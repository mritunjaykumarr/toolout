"use client";

import { use } from "react";
import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import { StatCard } from "@/components/StatCard";
import { Heart, Timer, ChevronDown, ChevronUp, CloudDownload } from "lucide-react";
import { TOOLS, CATEGORIES } from "@/lib/tools";
import { pageMetadata } from "@/lib/seo";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export const metadata = pageMetadata("/dashboard", "Dashboard | ToolOut", "Your ToolOut dashboard - saved tools, recently used, and collections");

export default function DashboardPage() {
  const { user } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const [savedTools, setSavedTools] = useState([]);
  const [recentlyUsed, setRecentlyUsed] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!user) return;
      
      try {
        const { data: saved } = await supabase
          .from("user_saved_tools")
          .select("*")
          .eq("user_id", user.id);
        
        const { data: recent } = await supabase
          .from("user_recent_tools")
          .select("*")
          .eq("user_id", user.id)
          .order("last_accessed", { ascending: false })
          .limit(5);
        
        setSavedTools(saved || []);
        setRecentlyUsed(recent || []);
      } catch (error) {
        useToast({
          title: "Error loading dashboard",
          description: "Could not load your saved tools and recent activity.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <p className="text-muted">Loading dashboard...</p>
      </div>
    );
  }

  const totalSaved = savedTools.length;
  const totalRecent = recentlyUsed.length;
  const syncStatus = "Synced";

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="pt-8 pb-6">
        <div className="safe-container flex flex-col gap-6">
          <Sidebar />
          <div className="flex-1 w-full space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <StatCard
                title="Saved Tools"
                value={totalSaved}
                subtitle="Tools in your collections"
                icon={<Heart />}
                variant="primary"
              />
              <StatCard
                title="Recently Used"
                value={totalRecent}
                subtitle="Last 7 days"
                icon={<Timer />}
                variant="primary"
              />
              <StatCard
                title="Sync Status"
                value={syncStatus}
                subtitle="Last synced today"
                icon={<CloudDownload />}
                variant="secondary"
              />
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Saved Tools</h2>
              
              <div className="flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center mb-3">
                <div>
                  <input
                    type="text"
                    placeholder="Search saved tools..."
                    className="flex-1 rounded-lg border-border px-3 py-2 focus:ring-2 focus-ring-[color:accent-soft] focus:outline-none"
                  />
                  <div className="flex gap-2 mt-2">
                    <select className="rounded-lg border-border px-2 py-1">
                      <option>Sort by: Recent</option>
                      <option>Sort by: Name</option>
                      <option>Sort by: Category</option>
                    </select>
                    <select className="rounded-lg border-border px-2 py-1">
                      <option>View: Grid</option>
                      <option>View: List</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ChevronDown className="size-4" />
                  <ChevronUp className="size-4 hidden" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedTools.map((tool) => (
                  <article
                    key={tool.id}
                    className="rounded-xl border border-border p-4 flex flex-col h-64 overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col h-full">
                      <span className="absolute top-2 right-2 badge badge-ghost">{tool.badge}</span>
                      <Link href={tool.path} className="flex-1 text-primary hover:text-primary-strong transition-colors flex flex-col h-full">
                        <h3 className="flex-1 line-clamp-2 truncate">{tool.title}</h3>
                        <p className="text-sm line-clamp-1 text-muted truncate">{tool.desc}</p>
                      </Link>
                      <div className="mt-auto flex justify-between pt-2">
                        <span className="text-caption tag tag-outline">{tool.categoryLabel}</span>
                        {tool.icon}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}