import React from "react";
import { Link, useLocation } from "react-router"
import './Breadcrumbs.css'

export default function BreadCrumbs () {
    const { pathname } = useLocation();

    const cleanPath = 
        pathname !== "/" && pathname.endsWith("/")
            ? pathname.slice(0, -1)
            : pathname;

    const segments = cleanPath.split("/").filter(Boolean);

    const crumbs = [
        {label: "Home", to: "/"},
        ...segments.map((segment, i) => {
            const to = "/" + segments.slice(0, i + 1).join("/");
            return {label: segment, to};
        }),
    ];


    return (
        <nav id="bread-crumbs">
            {crumbs.map((crumb, i) => {
                const isLast = i === crumbs.length - 1;
                return (
                    <React.Fragment key={crumb.to}>
                        {isLast ? (
                            <span className="breadcrumb-current">{crumb.label}</span>
                        ) : (
                            <Link to={crumb.to}>{crumb.label}</Link>
                        )}

                        {!isLast && <span className="breadcrumb-separator"> / </span>}
                    </React.Fragment>
                );
            })}
        </nav>
    );
}