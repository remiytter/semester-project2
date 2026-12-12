import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "/semester-project2/",
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        listing: fileURLToPath(new URL("./listing.html", import.meta.url)),
        register: fileURLToPath(new URL("./register.html", import.meta.url)),
        login: fileURLToPath(new URL("./login.html", import.meta.url)),
        create: fileURLToPath(new URL("./create.html", import.meta.url)),
        edit: fileURLToPath(new URL("./edit.html", import.meta.url)),
        profile: fileURLToPath(new URL("./profile.html", import.meta.url)),
        editProfile: fileURLToPath(new URL("./edit-profile.html", import.meta.url)),
        faq: fileURLToPath(new URL("./faq.html", import.meta.url)),
      },
    },
  },
});