import 'react-datepicker/dist/react-datepicker.css';

import Breadcrumbs from '../../components/Breadcrumbs/Breadcrumbs.jsx';
import './Stations.css';
import StationLatestCountView from "../../components/StationLatestCount/StationViewLatestCount.jsx";
import HistoricalUsageChartToggle from "../../components/HistoricalChartView/HistoricalUsageChartToggle.jsx";

export default function Stations() {

    return (
        <div id="station-details">
            <Breadcrumbs/>
            <StationLatestCountView/>
            <HistoricalUsageChartToggle/>
        </div>
    );
}
