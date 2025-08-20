import { Fragment, useContext } from "react";
import { Link, useLocation } from "react-router";
import { StationsContext } from "../../contexts/StationsContext.js";
import "./Breadcrumbs.css";

export default function BreadCrumbs() {
  const { pathname } = useLocation();
  const { stations } = useContext(StationsContext);

  const cleanPath =
    pathname !== "/" && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  const segments = cleanPath.split("/").filter(Boolean);

  const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const crumbs = [
    { label: "⌂", to: "/" },
    ...segments.map((segment, i) => {
      const to = "/" + segments.slice(0, i + 1).join("/");

      let label = capitalise(segment);

      if (i === 1 && segments[0] === "stations") {
        const station = stations.find((s) => String(s.id) === segment);
        if (station) {
          label = station.name;
        }
      }

      return { label, to };
    }),
  ];

  return (
    <nav id="bread-crumbs">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <Fragment key={crumb.to}>
            {isLast ? (
              <span className="breadcrumb-current">
                {crumb.to === "/" ? <img src="/home-icon-silhouette.png" alt="Home" className="home-icon" /> : crumb.label}
              </span>
            ) : (
              <Link to={crumb.to}>
                {crumb.to === "/" ? <img src="/home-icon-silhouette.png" alt="Home" className="home-icon" /> : crumb.label}
              </Link>
            )}

            {!isLast && <span>/</span>}
          </Fragment>
        );
      })}
    </nav>
  );
}
