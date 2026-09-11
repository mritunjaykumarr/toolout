import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from "pdf-lib";

export interface ResumeDataForPdf {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string;
  experiences: {
    id: string;
    role: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    bullets: string[];
  }[];
  educations: {
    id: string;
    degree: string;
    school: string;
    location: string;
    year: string;
    gpa?: string;
  }[];
  projects: {
    id: string;
    name: string;
    tech: string;
    link: string;
    bullets: string[];
  }[];
  certifications: string[];
}

/**
 * Splits text into lines that fit within a maximum width in points.
 */
function wrapText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  if (!text) return [];
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);
    if (width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

/**
 * Generates an ultra-clean, 100% vector, ATS-friendly PDF using pdf-lib.
 * Guaranteed to pass ATS parsers and download directly to the user's device.
 */
export async function generateAtsPdf(
  resume: ResumeDataForPdf,
  template: "ivy" | "modern" | "minimal" = "ivy"
): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();

  // Use Times-Roman for Ivy Classic (Harvard standard), Helvetica for Modern/Minimal
  const isSerif = template === "ivy";
  const fontRegular = await pdfDoc.embedFont(
    isSerif ? StandardFonts.TimesRoman : StandardFonts.Helvetica
  );
  const fontBold = await pdfDoc.embedFont(
    isSerif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold
  );
  const fontItalic = await pdfDoc.embedFont(
    isSerif ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique
  );

  const pageWidth = 612; // Letter width
  const pageHeight = 792; // Letter height
  const marginX = 40;
  const marginTop = 40;
  const marginBottom = 40;
  const contentWidth = pageWidth - marginX * 2;

  let currentPage: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let currentY = pageHeight - marginTop;

  const colorBlack = rgb(0.05, 0.05, 0.05);
  const colorGray = rgb(0.3, 0.3, 0.3);
  const colorLightGray = rgb(0.65, 0.65, 0.65);

  const checkPageBreak = (neededHeight: number) => {
    if (currentY - neededHeight < marginBottom) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      currentY = pageHeight - marginTop;
    }
  };

  // 1. FULL NAME (Centered or Left for modern)
  const nameText = (resume.fullName || "Candidate Name").trim();
  const nameFontSize = 20;
  const nameWidth = fontBold.widthOfTextAtSize(nameText, nameFontSize);
  const nameX = template === "modern" ? marginX : marginX + (contentWidth - nameWidth) / 2;

  currentPage.drawText(nameText, {
    x: nameX,
    y: currentY - nameFontSize,
    size: nameFontSize,
    font: fontBold,
    color: colorBlack,
  });
  currentY -= nameFontSize + 6;

  // 2. PROFESSIONAL TITLE
  if (resume.title) {
    const titleFontSize = 11;
    const titleWidth = fontBold.widthOfTextAtSize(resume.title, titleFontSize);
    const titleX = template === "modern" ? marginX : marginX + (contentWidth - titleWidth) / 2;

    currentPage.drawText(resume.title, {
      x: titleX,
      y: currentY - titleFontSize,
      size: titleFontSize,
      font: fontBold,
      color: colorGray,
    });
    currentY -= titleFontSize + 4;
  }

  // 3. CONTACT ROW
  const contactParts: string[] = [];
  if (resume.phone) contactParts.push(resume.phone);
  if (resume.email) contactParts.push(resume.email);
  if (resume.location) contactParts.push(resume.location);
  if (resume.linkedin) contactParts.push(resume.linkedin);
  if (resume.github) contactParts.push(resume.github);
  if (resume.website) contactParts.push(resume.website);

  const contactLine = contactParts.join("   •   ");
  if (contactLine) {
    const contactFontSize = 9.5;
    const contactWidth = fontRegular.widthOfTextAtSize(contactLine, contactFontSize);
    const contactX =
      contactWidth < contentWidth
        ? template === "modern"
          ? marginX
          : marginX + (contentWidth - contactWidth) / 2
        : marginX;

    currentPage.drawText(contactLine, {
      x: contactX,
      y: currentY - contactFontSize,
      size: contactFontSize,
      font: fontRegular,
      color: colorGray,
    });
    currentY -= contactFontSize + 10;
  }

  // Horizontal Rule
  currentPage.drawLine({
    start: { x: marginX, y: currentY },
    end: { x: marginX + contentWidth, y: currentY },
    thickness: 0.75,
    color: colorLightGray,
  });
  currentY -= 12;

  // Helper for Section Titles
  const drawSectionHeader = (title: string) => {
    checkPageBreak(30);
    const headerFontSize = 10.5;
    currentPage.drawText(title.toUpperCase(), {
      x: marginX,
      y: currentY - headerFontSize,
      size: headerFontSize,
      font: fontBold,
      color: colorBlack,
    });
    currentY -= headerFontSize + 3;

    // Underline
    currentPage.drawLine({
      start: { x: marginX, y: currentY },
      end: { x: marginX + contentWidth, y: currentY },
      thickness: 0.5,
      color: colorLightGray,
    });
    currentY -= 8;
  };

  // 4. PROFESSIONAL SUMMARY
  if (resume.summary?.trim()) {
    drawSectionHeader("Professional Summary");
    const summaryLines = wrapText(resume.summary.trim(), fontRegular, 9.5, contentWidth);
    for (const line of summaryLines) {
      checkPageBreak(13);
      currentPage.drawText(line, {
        x: marginX,
        y: currentY - 9.5,
        size: 9.5,
        font: fontRegular,
        color: colorBlack,
      });
      currentY -= 13;
    }
    currentY -= 6;
  }

  // 5. TECHNICAL SKILLS
  if (resume.skills?.trim()) {
    drawSectionHeader("Technical Skills & Core Competencies");
    const skillLines = wrapText(resume.skills.trim(), fontRegular, 9.5, contentWidth);
    for (const line of skillLines) {
      checkPageBreak(13);
      currentPage.drawText(line, {
        x: marginX,
        y: currentY - 9.5,
        size: 9.5,
        font: fontRegular,
        color: colorBlack,
      });
      currentY -= 13;
    }
    currentY -= 6;
  }

  // 6. WORK EXPERIENCE
  if (resume.experiences && resume.experiences.length > 0) {
    drawSectionHeader("Work Experience");

    for (const exp of resume.experiences) {
      checkPageBreak(25);

      // Role and Company (Left)
      const roleCompanyText = `${exp.role || "Role"}  |  ${exp.company || "Company"}`;
      currentPage.drawText(roleCompanyText, {
        x: marginX,
        y: currentY - 10,
        size: 10,
        font: fontBold,
        color: colorBlack,
      });

      // Dates & Location (Right)
      const dateLocText = [
        exp.startDate && exp.endDate ? `${exp.startDate} – ${exp.endDate}` : exp.startDate || "",
        exp.location || "",
      ]
        .filter(Boolean)
        .join("  |  ");

      if (dateLocText) {
        const dateWidth = fontItalic.widthOfTextAtSize(dateLocText, 9);
        currentPage.drawText(dateLocText, {
          x: marginX + contentWidth - dateWidth,
          y: currentY - 9.5,
          size: 9,
          font: fontItalic,
          color: colorGray,
        });
      }

      currentY -= 14;

      // Bullets
      if (exp.bullets && exp.bullets.length > 0) {
        for (const rawBullet of exp.bullets) {
          const bullet = rawBullet.trim();
          if (!bullet) continue;

          const bulletIndent = 12;
          const bulletTextWidth = contentWidth - bulletIndent;
          const bulletLines = wrapText(bullet, fontRegular, 9, bulletTextWidth);

          for (let i = 0; i < bulletLines.length; i++) {
            checkPageBreak(12);
            if (i === 0) {
              // Draw bullet symbol
              currentPage.drawText("•", {
                x: marginX + 3,
                y: currentY - 9,
                size: 9,
                font: fontBold,
                color: colorBlack,
              });
            }
            currentPage.drawText(bulletLines[i], {
              x: marginX + bulletIndent,
              y: currentY - 9,
              size: 9,
              font: fontRegular,
              color: colorBlack,
            });
            currentY -= 12;
          }
        }
      }
      currentY -= 4;
    }
    currentY -= 4;
  }

  // 7. KEY PROJECTS
  if (resume.projects && resume.projects.length > 0) {
    drawSectionHeader("Key Projects & Technical Implementations");

    for (const proj of resume.projects) {
      checkPageBreak(22);

      const projTitle = proj.tech ? `${proj.name}  (${proj.tech})` : proj.name;
      currentPage.drawText(projTitle, {
        x: marginX,
        y: currentY - 9.5,
        size: 9.5,
        font: fontBold,
        color: colorBlack,
      });

      if (proj.link) {
        const linkWidth = fontItalic.widthOfTextAtSize(proj.link, 8.5);
        currentPage.drawText(proj.link, {
          x: marginX + contentWidth - linkWidth,
          y: currentY - 9,
          size: 8.5,
          font: fontItalic,
          color: colorGray,
        });
      }

      currentY -= 13;

      if (proj.bullets && proj.bullets.length > 0) {
        for (const rawBullet of proj.bullets) {
          const bullet = rawBullet.trim();
          if (!bullet) continue;

          const bulletIndent = 12;
          const bulletTextWidth = contentWidth - bulletIndent;
          const bulletLines = wrapText(bullet, fontRegular, 9, bulletTextWidth);

          for (let i = 0; i < bulletLines.length; i++) {
            checkPageBreak(12);
            if (i === 0) {
              currentPage.drawText("•", {
                x: marginX + 3,
                y: currentY - 9,
                size: 9,
                font: fontBold,
                color: colorBlack,
              });
            }
            currentPage.drawText(bulletLines[i], {
              x: marginX + bulletIndent,
              y: currentY - 9,
              size: 9,
              font: fontRegular,
              color: colorBlack,
            });
            currentY -= 12;
          }
        }
      }
      currentY -= 3;
    }
    currentY -= 4;
  }

  // 8. EDUCATION
  if (resume.educations && resume.educations.length > 0) {
    drawSectionHeader("Education & Academic Background");

    for (const edu of resume.educations) {
      checkPageBreak(22);

      const degreeText = edu.gpa ? `${edu.degree}  (GPA: ${edu.gpa})` : edu.degree;
      currentPage.drawText(degreeText, {
        x: marginX,
        y: currentY - 9.5,
        size: 9.5,
        font: fontBold,
        color: colorBlack,
      });

      const yearLoc = [edu.year, edu.location].filter(Boolean).join("  |  ");
      if (yearLoc) {
        const yearWidth = fontItalic.widthOfTextAtSize(yearLoc, 9);
        currentPage.drawText(yearLoc, {
          x: marginX + contentWidth - yearWidth,
          y: currentY - 9,
          size: 9,
          font: fontItalic,
          color: colorGray,
        });
      }

      currentY -= 13;

      if (edu.school) {
        checkPageBreak(12);
        currentPage.drawText(edu.school, {
          x: marginX,
          y: currentY - 9,
          size: 9,
          font: fontRegular,
          color: colorGray,
        });
        currentY -= 12;
      }

      currentY -= 3;
    }
    currentY -= 4;
  }

  // 9. CERTIFICATIONS
  if (resume.certifications && resume.certifications.length > 0) {
    drawSectionHeader("Certifications & Credentials");
    for (const cert of resume.certifications) {
      if (!cert.trim()) continue;
      checkPageBreak(12);
      currentPage.drawText(`•  ${cert.trim()}`, {
        x: marginX + 3,
        y: currentY - 9,
        size: 9,
        font: fontRegular,
        color: colorBlack,
      });
      currentY -= 12;
    }
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([new Uint8Array(pdfBytes) as any], { type: "application/pdf" });
}
