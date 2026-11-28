# Chinua Primary School Website

## Website files
- `index.html` — page structure
- `styles.css` — design and responsive layout
- `script.js` — website features and content synchronisation
- `content.json` — editable public school information, announcements, resources and gallery
- `.pages.yml` — Pages CMS editor configuration
- `media/` — photographs uploaded through the CMS

## Edit the published website after deployment
This project is configured for **Pages CMS**, a GitHub-connected content editor. It does not require editing HTML for routine school updates.

1. Upload every project file and folder to the root of your GitHub repository. Make sure hidden file `.pages.yml` is included.
2. Publish the repository with GitHub Pages as usual (Settings → Pages → Deploy from a branch → `main` → `/ (root)`).
3. Open https://app.pagescms.org/ and sign in with the GitHub account that owns or can edit the school website repository.
4. Install/authorise the Pages CMS GitHub App for **only the Chinua website repository**.
5. Select the repository and its publishing branch. Open **School Website Content**.
6. Edit school details, update the photo gallery, add announcements and manage resource links. Use the image field to upload school photographs.
7. Save/commit the changes. Pages CMS writes the changes to GitHub. GitHub Pages then publishes the updated files; allow a short time for deployment to finish.

**Access control:** Only people whose GitHub accounts have write access to the repository and are authorised in Pages CMS can change the live website. Do not share the owner’s GitHub password. Give trusted school editors individual GitHub access and remove it when they no longer need it.

## Gallery photographs and permissions
The gallery includes genuine photographs from other Zambian schools, clearly labelled as examples and credited in `PHOTO-CREDITS.md`. They are not photographs of Chinua Primary School. PTA meeting, school office and Chinua classroom cards are placeholders. Upload genuine school photographs with appropriate permission; take particular care with identifiable children.

## Important notes
- The website's existing built-in teacher/admin portal stores some data in the visitor's browser. Those local changes are not automatically shared with all visitors. Use Pages CMS for public website content changes.
- The public `content.json` file is fetched by the website when it loads online. Do not put passwords, private learner records, examination marks, personal phone numbers of learners or other confidential data in it.
- Review all contact numbers, staff names and school information before publishing.
- Keep `index.html`, `styles.css`, `script.js`, `content.json`, `.pages.yml` and `media/` in the repository root/folder structure shown above.

## Local preview
Open `index.html` in a browser. Some browser features require HTTPS or a local development server.


## Fixed: previewing the gallery from index.html
`content-data.js` bundles a preview copy of the public content. This fixes the browser security limitation that prevents a page opened as `file://` from fetching `content.json`. The gallery content should now appear when opening `index.html` directly.

The example school photographs are hosted on Wikimedia Commons, so an internet connection is still required to display the photographs. The gallery layout and captions can load without internet. When the site is published, the website reads the latest `content.json` first, so online content updates remain supported.


## Rural Zambia photo backgrounds
The homepage hero and Admin Portal dashboard now use real photographs from Zambia. The school background shows pupils outside Lukamantano School near Monze; the admin dashboard includes a separate Zambian recreation photograph. They are representative examples, not photos of Chinua Primary School. Photo credits and Creative Commons licence details are in `PHOTO-CREDITS.md`. Internet access is required to load these Wikimedia-hosted images.


## Admissions forms and Admin Portal media tools
The Admissions page includes downloadable PDF application forms for ECE, Grade 1 and Form 1 in `forms/`. Families should print, complete and submit the relevant form to the school office; downloading does not constitute admission.

The Admin Portal now includes **Photos & Media** for uploading a photo to the current browser's local gallery, and **Files & Resources** for learning materials and school documents. As with the existing browser-based admin data, these local uploads do not automatically become public to all website visitors. To publish photographs on the GitHub Pages website, use Pages CMS → School Website Content → Gallery, upload the image there, and commit the change. Do not upload confidential learner records.

The hero uses a subtle Ken Burns-style pan/zoom effect on a real photograph of pupils outside a school in southern Zambia. It is representative imagery, not a photograph of Chinua Primary School. The movement respects reduced-motion accessibility settings.


## Website photo management (updated)

- The homepage welcome banner uses a large Zambian school-pupils photograph with a slow Ken Burns-style movement. Administrators can replace it in **Admin Portal → Photos & Media → Homepage moving background photo**.
- The public **Gallery** displays the website photographs. Administrators can edit titles and captions, replace images, and remove gallery entries in **Admin Portal → Photos & Media**.
- Teachers now have two separate upload actions in **Teachers’ Portal**: **Upload resource** (learning files) and **Upload photograph** (school-life photos submitted for admin review).
- Administrators can also upload learning files from **Admin Portal → Files & Resources**, and photographs from **Admin Portal → Photos & Media**.
- To publish photographs for every website visitor, use **Admin Portal → Publish → Create content.json**, then upload the resulting `content.json` into the same website folder as `index.html`, replacing the previous file. The export embeds locally uploaded photos so they remain available to visitors.
- Upload only photographs the school has permission to publish. Obtain parent/guardian permission before publishing identifiable learner photographs.

**Storage note:** uploads are first stored in the browser on the device used for the upload. The exported `content.json` is the publishing step that makes those updates available to all visitors. Uploading files in a browser does not directly write to the GitHub repository.


## Staff sign-in (Teachers' and Admin)
- Show password tick box on every password field (sign-in, reset, Change passwords).
- With a school server set in `config.js`, each person signs in with their staff email or phone number, creates their own account with a code sent automatically to that email/phone, and can reset a forgotten password the same way. Without a server address the portals keep the device-only passwords, and the reset page offers the office WhatsApp/email request plus recovery code.
- See `../server/README.md` to put the server online.
