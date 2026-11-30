import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';

export async function generateDefaultResumePdf(outputPath) {
  await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(outputPath);

    doc.on('error', reject);
    stream.on('error', reject);
    stream.on('finish', () => resolve(outputPath));

    doc.pipe(stream);

    doc.fontSize(22).fillColor('#0B0D0E').text('Sarthak Bhatnagar', { align: 'left' });
    doc.moveDown(0.2);
    doc
      .fontSize(11)
      .fillColor('#333333')
      .text('Full Stack Developer | MERN & MEAN');
    doc
      .fontSize(9)
      .fillColor('#555555')
      .text(
        'Email: sarthakbhatnagar2005@gmail.com  |  GitHub: github.com/Sarthakbhai395  |  LinkedIn: linkedin.com/in/sarthak-bhatnagar-801a02343/'
      );
    doc.moveDown(0.8);

    doc.fontSize(13).fillColor('#0B0D0E').text('Professional Summary');
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke('#CCCCCC');
    doc.moveDown(0.4);
    doc
      .fontSize(10)
      .fillColor('#222222')
      .text(
        'Full Stack Developer with approximately two years of hands-on experience building modern web applications, scalable backend services, responsive interfaces, REST APIs, authentication systems, and database-driven digital products using JavaScript, React.js, Angular, Node.js, Express.js, MongoDB, and SQL databases.'
      );
    doc.moveDown(0.9);

    doc.fontSize(13).fillColor('#0B0D0E').text('Professional Experience');
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke('#CCCCCC');
    doc.moveDown(0.4);

    doc.fontSize(11).fillColor('#0B0D0E').text('Dream Flute Production Pvt. Ltd.');
    doc.fontSize(9.5).fillColor('#555555').text('Full Stack Developer  |  March 2025 – November 2026');
    doc
      .fontSize(9.5)
      .fillColor('#222222')
      .text(
        '• Building modern web applications, scalable backend services, REST APIs, and responsive user interfaces across MERN & MEAN stacks.'
      );
    doc.moveDown(0.6);

    doc.fontSize(11).fillColor('#0B0D0E').text('9Pages Tech Solutions Pvt. Ltd.');
    doc.fontSize(9.5).fillColor('#555555').text('Full Stack Developer  |  January 2024 – January 2025');
    doc
      .fontSize(9.5)
      .fillColor('#222222')
      .text(
        '• Developed responsive web interfaces, authentication systems, RESTful APIs, and database-driven digital products.'
      );
    doc.moveDown(0.9);

    doc.fontSize(13).fillColor('#0B0D0E').text('Featured Projects');
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke('#CCCCCC');
    doc.moveDown(0.4);
    doc.fontSize(10).fillColor('#222222').text('• Learn to Earn Labs — https://learntoearnlabs.com/');
    doc.fontSize(10).fillColor('#222222').text('• Khushburat — https://khushburat.com/');
    doc.fontSize(10).fillColor('#222222').text('• WishStone — https://www.wishstone.in/');
    doc.moveDown(0.9);

    doc.fontSize(13).fillColor('#0B0D0E').text('Technical Skills');
    doc.moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke('#CCCCCC');
    doc.moveDown(0.4);
    doc
      .fontSize(10)
      .fillColor('#222222')
      .text(
        'Frontend: JavaScript (ES2023+), React.js, Angular, Tailwind CSS, Vite\nBackend & APIs: Node.js, Express.js, REST APIs, Zod/Joi Validation\nDatabases & Auth: MongoDB, Mongoose ODM, SQL, JWT, HTTP-Only Cookies, Google OAuth\nTesting & Deployment: Vitest, Supertest, Playwright, Git, Cloudinary, Vercel, Render'
      );

    doc.end();
  });
}
