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
            // 'onClick': evt_click_gotoShifts,
            'iconDefault': SvgIcons[ 'queryStats' ]
        })
    }
};