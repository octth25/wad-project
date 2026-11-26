import { Route, Routes } from "react-router-dom";
import Layout from "./Layout.jsx";
import RouteGuard from "./RouteGuard.jsx";
import { routes } from "./routes.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {routes.map(({ path, Component, roles }) => (
          <Route key={path} path={path}
            element={roles ? <RouteGuard roles={roles}><Component /></RouteGuard> : <Component />} />
        ))}
      </Route>
    </Routes>
  );
}
