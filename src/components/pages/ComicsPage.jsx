import { Helmet } from "react-helmet";

import ComicsList from "../comicsList/ComicsList.jsx";
import AppBanner from "../appBanner/AppBanner.jsx";

const ComicsPage = () => {
    return (
        <>
            <Helmet>
                <meta
                    name="description"
                    content="Page with list of our comics"
                    />
                <title>Comics page</title>
            </Helmet>
            <AppBanner/>
            <ComicsList/>
        </>
    )
}

export default ComicsPage;