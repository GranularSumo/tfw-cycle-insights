import { Link } from "react-router"
import './Breadcrumbs.css'

export default function BreadCrumbs () {
    return (
        <div className="bread-crumbs">
            <Link to={"/"}>Home</Link>
            <p> / </p>
            <Link to={"/stations"}>Stations</Link>
            <p> / </p>
            <p> Cardiff Central Station </p>
        </div>
    )
}