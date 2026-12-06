function evt_click_body( evt ) {

    const path = evt.composedPath();

    let buttonDownvote = null;
    let buttonUpvote = null;
    let post = null;

    for ( const el of path ) {

        // Skip window, document, and ShadowRoot objects since they lack .matches()
        if ( el instanceof Element ) {

            if ( buttonDownvote === null && el.matches( 'button[data-action-bar-action="downvote"]' ) ) {

                buttonDownvote = el;
            }

            if ( buttonDownvote === null && el.matches( 'button[data-action-bar-action="upvote"]' ) ) {

                buttonUpvote = el;
            }

            if ( post === null && el.matches( "shreddit-post" ) ) {

                post = el;

            }
        }
    }

    if ( post ) {

        if ( buttonDownvote ) {

            console.log( "Downvoted post:" );
            console.log( post );

        } else if ( buttonUpvote ) {

            console.log( "Upvoted post:" );
            console.log( post );

        }

    }

};




async function initAddon() {

    document.addEventListener( 'click', evt_click_body, true );

    await browser.storage.local.set({
        'somethings': 'else',
        'nothingimportant': 1,
        'onemore': 'test'
    });

    console.log( await browser.storage.local.get( 'test' ) );

    // await browser.storage.local.clear();

    console.log( 'test3' );

    console.log( await browser.storage.local.get( 'onemore' ) );

}

initAddon();