# Hazey's Cursor Studio

A tiny cursor customizer made as a gift for Hazey. It runs as a static website with no build step.

## Run it

Open `index.html` in a browser, or serve this folder with any static file server. The built-in Flower, Me, and Anya cursor downloads are prebuilt `.cur` files, so those work when the page is opened directly from a clone. To use background removal, serve the folder locally and stay online for the first model download:

```sh
python -m http.server 4173
```

Then open `http://127.0.0.1:4173`. Background removal runs in the browser; the image is not uploaded.

## What it does

- Preview the flower, heart, star, Me cutout, Anya, or a picture you upload
- Switch between light and dark themes; the choice is remembered in the browser
- Change the cursor color and size
- Download the selected cursor as a Windows `.cur` file
- Download the paired Anya normal and hover cursors
- Uploads stay in your browser and are never sent anywhere
- Choose to keep an uploaded image whole or remove its background

The Flower preset uses an original illustrated cursor. The Me preset uses a transparent cutout from the provided photo.

The Anya preset has a closed-mouth smile for the normal state and an open-mouth expression for hover. The website switches across clickable controls. On Windows, download both files and assign `anya-cursor-normal.cur` to **Normal Select** and `anya-cursor-hover.cur` to **Link Select** in Mouse Properties > Pointers. Windows applications use **Link Select** for links, but ordinary desktop app icons may keep using **Normal Select**.
