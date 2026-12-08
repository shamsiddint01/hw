# BlackPearl Frontend

Standalone React, TypeScript, and Vite application for the BlackPearl vocabulary platform.

## Development

From the repository root:

```sh
cp frontend/.env.example frontend/.env
npm --prefix frontend run dev
```

`VITE_API_BASE_URL` points to the backend API root. The local default is `http://localhost:8888/api`.

Other useful commands:

```sh
npm --prefix frontend run typecheck
npm --prefix frontend run lint
npm --prefix frontend run build
```

## Routes

- `/login`
- `/dictionary`
- `/vocabulary`
- `/progress`
- `/profile`

The current screens are UI previews. They do not call backend endpoints; dictionary and user-data features remain unintegrated until the corresponding API capabilities are available.

The interface currently supports Uzbek, English, and Russian.
