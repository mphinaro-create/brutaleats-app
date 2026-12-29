<img src="public/favicon.svg" alt="Dik Dol logo" width="72" />

# Dik Dol (BrutalEats app, stage 2)

A Vue 3 web app for customers and staff. It uses my own API from stage 1.

My backend repository: https://github.com/mphinaro-create/brutaleats-api

## Live links

- App: https://brutaleats-phinaro.netlify.app
- API: https://brutaleats-api.onrender.com/api/health

The backend uses a free plan and sleeps when nobody uses it. The first request can take about one minute.

## How to run

### 1. The backend (stage 1)

1. `git clone https://github.com/mphinaro-create/brutaleats-api.git`
2. In that folder: `npm install`
3. Copy `.env.example` to `.env`
4. Start MongoDB
5. `npm run seed` (deletes the old data and adds the sample data)
6. `npm run dev`, then open http://localhost:3000/api/health

### 2. The app (this repository)

1. In this folder: `npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev`, then open http://localhost:5173

## Which style I used

Options API or Composition API: Options API

## Screens

| Screen | Address |
| --- | --- |
| A · Restaurant list | `/` |
| B · Restaurant: menu and reviews | `/restaurants/:id` |
| C · Edit or delete a review | `/reviews/:id/edit` |
| D · Cart and checkout | `/cart` |
| E · My orders | `/orders` |
| F · Order tracking | `/orders/:id` |
| G · Order desk | `/staff/orders` |
| H · Manage restaurants | `/staff/restaurants` |
| I · Manage menu | `/staff/restaurants/:id/menu` |
| J · Manage drivers | `/staff/drivers` |

## Put the app on Netlify

1. Build command: `npm run build`. Publish folder: `dist`
2. Set `VITE_API_URL` to the address of the online backend (no `/` at the end) before the build
3. `public/_redirects` sends every address to `index.html`, so a refresh on `/orders` works
