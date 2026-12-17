async function init() {

    const respose       = await browser.storage.local.get( 'downvotes' );
    const downvotes     = respose.downvotes;
    const fragment      = document.createDocumentFragment();

    for ( const downvote of downvotes ) {

        new RowTable({
            'parent': fragment,
            'dataAttrs': {
                'url': downvote.url
            },
            'onClick': function( evt ) {

                window.open( evt.currentTarget.getAttribute( 'data-url' ) );

            },
            'elements': [
                {
                    'type': 'info',
                    'title': downvote.title
                },
                {
                    'type': 'info',
                    'subtitle': 'r/ ' + downvote.subreddit,
                    'classes': [ 'width10' ]
                },
                {
                    'type': 'info',
                    'subtitle': downvote.author.displayName,
                    'classes': [ 'width10' ]
                }
            ]
        });

    }

    AppState.elems.table.appendChild( fragment );

};




const AppState = {
    'elems': {
        'table': document.querySelector( '.js_table' )
    },
    'modules': {
        'header': new Header({
            'main': {
                'title': 'Dashboard',
                'subtitle': 'Inspect the upvotes and downvotes that have been registered',
            }
        })
    }
};

init();