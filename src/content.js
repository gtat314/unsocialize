async function js_storeVote( postData, selection ) {

    let dataArr = [];

    try {

        const storageResult = await browser.storage.local.get( selection );

        const keyExists = Object.prototype.hasOwnProperty.call( storageResult, selection );

        if ( keyExists === false || storageResult[ selection ] === undefined ) {

            console.log( 'No "' + selection + '" entry exists in storage yet. Starting with an empty array.' );
            dataArr = [];

        } else {

            if ( Array.isArray( storageResult[ selection ] ) === true ) {

                dataArr = storageResult[ selection ];

            } else {

                console.warn( 'Storage entry "' + selection + '" exists, but is not an array:', storageResult[ selection ] );
                dataArr = [];

            }

        }

    } catch ( error ) {

        console.error( 'Failed to read "' + selection + '" from browser.storage.local:', error );
        
        return false;

    }

    dataArr.push( postData );

    await browser.storage.local.set({
        [ selection ]: dataArr
    });

    console.log( await browser.storage.local.get( selection ) );

};

function extractPostData( post ) {

    // Guard check: make sure we received a valid HTML element
    if ( post === null || ! ( post instanceof Element ) ) {

        return null;

    }

    // -------------------------------------------------------------------------
    // 1. EXTRACT POST ID (e.g. "t3_1abc23")
    // -------------------------------------------------------------------------
    let postId = null;

    const idAttribute = post.getAttribute( "id" );

    if ( idAttribute !== null && idAttribute.trim() !== "" ) {

        postId = idAttribute.trim();

    }

    // -------------------------------------------------------------------------
    // 2. EXTRACT POST TITLE
    // Primary source: the "post-title" attribute on <shreddit-post>
    // Fallback source: the child element with slot="title"
    // -------------------------------------------------------------------------
    let postTitle = null;

    const titleAttribute = post.getAttribute( "post-title" );

    if ( titleAttribute !== null && titleAttribute.trim() !== "" ) {

        postTitle = titleAttribute.trim();
    } else {

        const titleSlotElement = post.querySelector( '[slot="title"]' );

        if ( titleSlotElement !== null ) {

            const slotText = titleSlotElement.textContent;

            if ( slotText !== null && slotText.trim() !== "" ) {

                postTitle = slotText.trim();

            }

        }

    }

    // -------------------------------------------------------------------------
    // 3. EXTRACT PERMALINK & FULL URL
    // Primary source: the "permalink" attribute on <shreddit-post>
    // Fallback source: the anchor link pointing to "/comments/"
    // -------------------------------------------------------------------------
    let rawPermalink = null;

    const permalinkAttribute = post.getAttribute( "permalink" );

    if ( permalinkAttribute !== null && permalinkAttribute.trim() !== "" ) {

        rawPermalink = permalinkAttribute.trim();

    } else {

        const postLinkElement = post.querySelector( 'a[slot="full-post-link"], a[href*="/comments/"]' );

        if ( postLinkElement !== null ) {

            const hrefAttribute = postLinkElement.getAttribute( "href" );

            if ( hrefAttribute !== null && hrefAttribute.trim() !== "" ) {

                rawPermalink = hrefAttribute.trim();

            }
            
        }

    }

    let fullUrl = null;

    if ( rawPermalink !== null ) {

        if ( rawPermalink.indexOf( "http://" ) === 0 || rawPermalink.indexOf( "https://" ) === 0 ) {

            fullUrl = rawPermalink;

        } else {

            fullUrl = "https://www.reddit.com" + rawPermalink;

        }

    }

    // -------------------------------------------------------------------------
    // 4. EXTRACT SUBREDDIT NAME
    // Checks "subreddit-name" first, then falls back to "subreddit-prefixed-name"
    // -------------------------------------------------------------------------
    let rawSubreddit = null;

    const subNameAttribute      = post.getAttribute( "subreddit-name" );
    const subPrefixedAttribute  = post.getAttribute( "subreddit-prefixed-name" );

    if ( subNameAttribute !== null && subNameAttribute.trim() !== "" ) {

        rawSubreddit = subNameAttribute.trim();

    } else if ( subPrefixedAttribute !== null && subPrefixedAttribute.trim() !== "" ) {

        rawSubreddit = subPrefixedAttribute.trim();

    }

    let subreddit = null;

    if ( rawSubreddit !== null ) {

        // Strip leading "r/" if present so `subreddit` is always the clean name
        if ( rawSubreddit.toLowerCase().indexOf( "r/" ) === 0 ) {

            subreddit = rawSubreddit.substring( 2 ).toLowerCase();

        } else {

            subreddit = rawSubreddit.toLowerCase();

        }

    }

    // -------------------------------------------------------------------------
    // 5. EXTRACT AUTHOR INFO (Account Username, Display Name, and Profile URL)
    // -------------------------------------------------------------------------
    let username        = null;
    let displayName     = null;

    const authorAttribute = post.getAttribute( "author" );

    let cleanedAuthor = null;

    if ( authorAttribute !== null && authorAttribute.trim() !== "" ) {

        cleanedAuthor = authorAttribute.trim();

        // Strip leading "u/" if present
        if ( cleanedAuthor.toLowerCase().indexOf( "u/" ) === 0 ) {

            cleanedAuthor = cleanedAuthor.substring( 2 );

        }

    }

    if ( cleanedAuthor === null || cleanedAuthor === "[deleted]" ) {

        // Account was deleted, so there is no valid username or profile URL
        username        = null;
        displayName     = "[deleted]";

    } else {

        // Unique Reddit handle used in URLs (e.g. "spez")
        username = cleanedAuthor.toLowerCase();

        // Default the display name to the username handle
        displayName = cleanedAuthor;

        // Check if the visible author link inside the post displays a separate name
        const relativeAuthorSelector = 'a[href^="/user/' + username + '"]';
        const fullAuthorSelector     = 'a[href^="https://www.reddit.com/user/' + username + '"]';
        const authorLinkElement      = post.querySelector( relativeAuthorSelector + ', ' + fullAuthorSelector );

        if ( authorLinkElement !== null ) {

            const linkText = authorLinkElement.textContent;

            if ( linkText !== null && linkText.trim() !== "" ) {

                let cleanedLinkText = linkText.trim();

                if ( cleanedLinkText.toLowerCase().indexOf( "u/" ) === 0 ) {

                    cleanedLinkText = cleanedLinkText.substring( 2 );

                }

                if ( cleanedLinkText !== "" ) {

                    displayName = cleanedLinkText;

                }

            }

        }

    }

    // -------------------------------------------------------------------------
    // 6. RETURN STRUCTURED OBJECT
    // -------------------------------------------------------------------------
    return {
        'id':           postId,
        'title':        postTitle,
        'url':          fullUrl,
        'subreddit':    subreddit,
        'author': {
            'username':     username,
            'displayName':  displayName
        }
    };

};




async function evt_click_body( evt ) {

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

            if ( buttonUpvote === null && el.matches( 'button[data-action-bar-action="upvote"]' ) ) {

                buttonUpvote = el;
            }

            if ( post === null && el.matches( "shreddit-post" ) ) {

                post = el;

            }
        }
    }

    if ( post ) {

        if ( buttonDownvote ) {

            const postData = extractPostData( post );
            const wasAlreadyDownvoted = buttonDownvote.getAttribute( "aria-pressed" ) === "true";

            if ( wasAlreadyDownvoted === true ) {

                console.log( "Removed downvote on post:" );
                console.log( postData );

            } else {

                console.log( "Added downvote on post:" );
                console.log( postData );

                await js_storeVote( postData, 'downvotes' );

            }

        } else if ( buttonUpvote ) {

            const postData = extractPostData( post );
            const wasAlreadyUpvoted = buttonUpvote.getAttribute( "aria-pressed" ) === "true";

            if ( wasAlreadyUpvoted === true ) {

                console.log( "Removed upvote on post:" );
                console.log( postData );

            } else {

                console.log( "Added upvote on post:" );
                console.log( postData );

                await js_storeVote( postData, 'upvotes' );

            }

        }

    }

};




async function initAddon() {

    document.addEventListener( 'click', evt_click_body, true );

    // await browser.storage.local.set({
    //     'somethings': 'else',
    //     'nothingimportant': 1,
    //     'onemore': 'test'
    // });

    // console.log( await browser.storage.local.get( 'test' ) );

    // await browser.storage.local.clear();

    // console.log( 'test3' );

    // console.log( await browser.storage.local.get( 'onemore' ) );

}

initAddon();