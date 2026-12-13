# StudentAuction

Auction website for students developed for Semester Project 2 at Noroff.

Visitors without an account can browse and search auction listings.
Users with an `@stud.noroff.no` email address can create
listings, manage their profile and place bids using virtual credits.

## Links

- [Live website](https://remiytter.github.io/semester-project2/)
- [GitHub repository](https://github.com/remiytter/semester-project2)
- [Figma design and style guide](https://www.figma.com/design/bt8jq13UMA8u270FEjGPr7/Semester-project-2)
- [Project board and roadmap](https://github.com/users/remiytter/projects/9)

## Features

- Browse, search and filter auction listings.
- Load more listings.
- View listing details, images and bid history.
- View live auction countdowns and relative bid times.
- Register, log in and log out.
- Create listings with descriptions, images and deadlines.
- Edit and delete your own listings.
- Place bids on other users active auctions.
- View your available credit balance across pages.
- Edit your profile bio, avatar and banner.
- View listings you have created and bid on.
- Read answers to common questions on the FAQ page.
- Responsive layouts for mobile and desktop.

## Technologies

- HTML
- Vanilla JavaScript
- Bootstrap 5
- Sass
- Vite
- Noroff API v2
- GitHub Actions
- GitHub Pages

## Getting started

### Prerequisites

- Node.js 24
- npm
- A Noroff API key for authenticated requests

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/remiytter/semester-project2.git
   ```

2. Open the project folder:

   ```bash
   cd semester-project2
   ```

3. Install dependencies:

   ```bash
   npm ci
   ```

4. Create a `.env` file in the project root and add your Noroff API key:

   ```env
   VITE_NOROFF_API_KEY=your_api_key_here
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL shown in the terminal.

Restart the development server after changing environment variables.

### Environment variables

The `.env` file is excluded from version control.

Vite includes variables prefixed with `VITE_` in the browser build.
This keeps the key out of the repository source files, but does not
make it secret in the deployed application.

## Production build

Build the website:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment

The website is built and deployed to GitHub Pages through GitHub
Actions when changes are pushed to `main`.

The deployment workflow reads `VITE_NOROFF_API_KEY` from a GitHub
Actions repository secret and makes it available during the build.

Vite uses `/semester-project2/` as the base path for GitHub Pages.
Update this setting if deploying under a different repository name
or path.

## Testing

I did manual testing on the deployed website, covering:

- Browsing, searching, filtering and loading more listings.
- Listing details, image galleries and bid history.
- Registration validation, login and logout.
- Access to features that require authentication.
- Creating, editing and deleting listings.
- Bidding, including invalid amounts and restrictions.
- Profile editing and profile listing sections.
- Credit balance visibility and updates.
- Mobile navigation and layout.
- Keyboard navigation and visible focus indicators.

## Author

Remi Ytterdahl

- [GitHub](https://github.com/remiytter)
