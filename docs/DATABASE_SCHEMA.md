# Database Schema Design (`sarthak_portfolio`)

Database Engine: **MongoDB** (Mongoose ODM)

## Collections Overview

1. **`users`**
   - Fields: `name`, `email` (unique, indexed), `passwordHash` (`select: false`), `role` (`admin`), `isActive`, `failedLoginAttempts`, `lockUntil`, `lastLoginAt`, `timestamps`.
   - Purpose: Admin account store provisioned solely by `server/src/scripts/seed.js`.

2. **`projects`**
   - Fields: `title`, `slug` (unique index), `shortDescription`, `category`, `featured`, `status` (`published` | `draft`), `displayOrder`, `overview`, `problemStatement`, `solution`, `contribution`, `role`, `developmentPeriod`, `responsibilities[]`, `techStack[]`, `features[]`, `challenges`, `verifiedResults`, `liveUrl`, `repoUrl`, `thumbnail`, `gallery[]`, `isDeleted`, `deletedAt`, `timestamps`.
   - Indexes: `slug` (unique), text index across `{ title, shortDescription, techStack, category }`, compound index `{ isDeleted, status, featured, displayOrder, createdAt }`.

3. **`experiences`**
   - Fields: `company`, `role`, `location`, `employmentType`, `startDateLabel`, `endDateLabel`, `isCurrent`, `displayOrder`, `summary`, `responsibilities[]`, `technologies[]`, `contributions[]`, `achievements[]`, `relatedProjects[]`, `status`, `isDeleted`, `deletedAt`, `timestamps`.

4. **`skills`**
   - Fields: `name`, `category` (enum of 9 BRD categories), `proficiencyLevel` (`Core` | `Proficient` | `Familiar`), `displayOrder`, `status`, `isDeleted`, `deletedAt`, `timestamps`.

5. **`services`**
   - Fields: `title`, `slug` (unique index), `summary`, `deliverables[]`, `displayOrder`, `status`, `isDeleted`, `deletedAt`, `timestamps`.

6. **`testimonials`**
   - Fields: `authorName`, `authorRole`, `company`, `quote`, `projectRef` (ObjectId ref `Project`), `featured`, `displayOrder`, `status`, `isDeleted`, `deletedAt`, `timestamps`.

7. **`messages`**
   - Fields: `name`, `email`, `subject`, `message`, `status` (`unread` | `read` | `archived`), `adminNotes`, `ipHash` (`select: false`), `emailNotificationStatus` (`sent` | `skipped` | `failed`), `isDeleted`, `deletedAt`, `timestamps`.

8. **`siteSettings`**
   - Singleton document (`key: 'default'` unique): `fullName`, `professionalTitle`, `availabilityStatus`, `availabilityLabel`, `heroHeadline`, `heroSubheadline`, `introSummary`, `aboutBio`, `developmentPhilosophy`, `professionalInterests[]`, `developmentProcess[]`, `profileImage`, `resume`, `contactEmail`, `location`, `socialLinks`.

9. **`seoMetadata`**
   - Fields: `pageKey` (unique index), `title`, `description`, `canonicalPath`, `ogTitle`, `ogDescription`, `ogImage`, `twitterCard`, `noIndex`, `timestamps`.

10. **`analyticsEvents`**
    - Fields: `eventType` (`project_visit` | `resume_download` | `page_view` | `contact_submit`), `targetSlug`, `path`, `referrer`, `timestamp` (indexed).

11. **`mediaAssets`**
    - Fields: `url`, `publicId`, `provider` (`cloudinary` | `local`), `resourceType` (`image` | `raw`), `filename`, `mimeType`, `sizeBytes`, `alt`, `isDeleted`, `timestamps`.

12. **`adminSessions`**
    - Fields: `userId` (ref `User`), `sessionId` (unique), `authMethod` (`password` | `google`), `ipHash`, `userAgent`, `lastActiveAt`, `expiresAt`, `revokedAt`, `timestamps`.

13. **`auditLogs`**
    - Fields: `actorEmail`, `action`, `resourceType`, `resourceId`, `status` (`success` | `failure`), `detail`, `ipHash`, `timestamps`.

