async function evt_click_openDashboard() {

    try {

        const dashboardUrl = browser.runtime.getURL( "html/dashboard.html" );

        await browser.tabs.create(
            {
                'url': dashboardUrl
            }
        );

        window.close();

    } catch ( error ) {

        console.error( 'Failed to open dashboard tab:', error );

    }

};




const AppState = {
    'modules': {
        'explain': new Explainer({
            'parent': '.js_explain',
            'text': 'Unsocialize options'
        }),
        'gotoDataButton': new ButtonRow({
            'parent': '.js_gotoData',
            'title': 'View Data',
            'subtitle': 'Click to view the cumulative data from your upvotes and downvotes',
            'onClick': evt_click_openDashboard,
            'iconDefault': SvgIcons[ 'queryStats' ]
        })
    }
};