TwitTime = function () {
    var _id = "my-timeline";
    var timeLine;
    var _startDate, _endDate;
    var eventSource = new Timeline.DefaultEventSource();
    var bandInfos;
    var _initialized = false;
    var _handles = [];
    var _jsonSuccess;
    function getTwitterTimeline(divId, userName) {
        if (_initialized) {
            mergeTweets(userName);
            return;
        }
        toastr.info("Loading twitter stream for @" + userName, "TwitterTimeline");

        if (divId)
            _id = divId;

        _jsonSuccess = false;
        var url = 'http://twitter.com/status/user_timeline/' + userName + '.json?count=200&callback=?';
        $.getJSON(url, function (data) {
            _jsonSuccess = true;
            var imgUrl = data[0].user.profile_image_url;
            var name = data[0].user.name;
            var handle = { handle: userName, name: name, img: imgUrl, user: data[0].user };
            _handles.push(handle);
            toastr.info("Got " + data.length + " tweets", "TwitterTimeline");
            $("#my-timeline").fadeIn('slow');
            $("#timelinecontrols").fadeIn('slow');
            _endDate = new Date(1);
            _startDate = new Date();
            $.each(data, function (i, item) {
                var dateEvent = Date.parse(item.created_at);
                _endDate = (dateEvent > _endDate) ? (new Date(dateEvent)) : _endDate;
                _startDate = (dateEvent < _startDate) ? (new Date(dateEvent)) : _startDate;
                var html = replaceUrlWithHtmlLinks(item.text);
                html = replaceHandlesWithHtmlLinks(html);
                var evt = new Timeline.DefaultEventSource.Event(
                   new Date(dateEvent), //start
                   null, //end
                   null, //latestStart
                   null, //earliestEnd
                   true, //instant
                   item.text.substr(0, 47) + '...', //text
                   html //description
                );
                evt._icon = imgUrl;
                eventSource.add(evt);
            });
            toastr.info("Tweets range from " + new Date(_startDate).toGMTString() + " to " + new Date(_endDate).toGMTString(), "TwitterTimeline");

            //            var theme = Timeline.getDefaultTheme();
            //            theme.event.bubble.height = 220;
            //            theme.autoWidth = true; // Set the Timeline's "width" automatically.
            //            // Set autoWidth on the Timeline's first band's theme,
            //            // will affect all bands.
            //            theme.timeline_start = new Date(_startDate);
            //            theme.timeline_stop = new Date(_endDate);

            bandInfos = [
                Timeline.createBandInfo({
                    trackGap: 0.2,
                    width: "92%",
                    intervalUnit: Timeline.DateTime.HOUR,
                    intervalPixels: 500,
                    eventSource: eventSource,
                    timeZone: new Date().getTimezoneOffset() / 60,
                    date: new Date(_endDate).toGMTString()
                }),
                Timeline.createBandInfo({
                    showEventText: false,
                    trackHeight: 0.5,
                    trackGap: 0.2,
                    width: "8%",
                    intervalUnit: Timeline.DateTime.DAY,
                    intervalPixels: 300,
                    eventSource: eventSource,
                    timeZone: new Date().getTimezoneOffset() / 60,
                    date: new Date(_endDate).toGMTString()
                })
            ];

            bandInfos[1].syncWith = 0;
            bandInfos[1].highlight = true;
            MonkeyPatchTimeFormat();

            timeLine = Timeline.create(document.getElementById(_id), bandInfos, Timeline.HORIZONTAL);

            InitializeList();

            makeUnselectable(document.getElementById("my-timeline")); //Looks ugly when user drags timeline and it selects the text, this should fix it in most browsers

            _initialized = true;
        })
        .success(function () { toastr.success("Done", "TwitterTimeline"); })
        .error(function () { toastr.error("Unexpected error", "TwitterTimeline"); });

        // Set a 5-second (or however long you want) timeout to check for errors
//        setTimeout(function () {
//            if (!_jsonSuccess) {
//                toastr.warning("Looks like the Twitter request failed", "TwitterTimeline");
//            }
//        }, 5000);
    }

    function mergeTweets(userName) {
        toastr.info("Merging twitter stream for @" + userName, "TwitterTimeline");

        for (var i = 0; i < _handles.length; i++) {
            if (_handles[i].handle === userName) {
                toastr.warning("Already loaded stream for @" + userName, "TwitterTimeline");
                return;
            }
        }

        var url = 'http://twitter.com/status/user_timeline/' + userName + '.json?count=200&callback=?';
        _jsonSuccess = false;
        $.getJSON(url, function (data) {
            var imgUrl = data[0].user.profile_image_url;
            var name = data[0].user.name;
            var handle = { handle: userName, name: name, img: imgUrl, user: data[0].user };
            hvm.addHandle(handle);

            toastr.info("Got " + data.length + " tweets", "TwitterTimeline");
            $.each(data, function (i, item) {
                var dateEvent = Date.parse(item.created_at);
                _endDate = (dateEvent > _endDate) ? (new Date(dateEvent)) : _endDate;
                _startDate = (dateEvent < _startDate) ? (new Date(dateEvent)) : _startDate;
                var html = replaceUrlWithHtmlLinks(item.text);
                var html = replaceHandlesWithHtmlLinks(html);
                var evt = new Timeline.DefaultEventSource.Event(
                   new Date(dateEvent), //start
                   null, //end
                   null, //latestStart
                   null, //earliestEnd
                   true, //instant
                   item.text.substr(0, 47) + '...', //text
                   html //description
                );
                evt._icon = imgUrl;
                eventSource._events.add(evt);
            });
            eventSource._fire("onAddMany", []);
            timeLine.layout();
        })
        .success(function () { toastr.success("Done", "TwitterTimeline"); })
        .error(function () { toastr.error("Unexpected error", "TwitterTimeline"); });

        // Set a 5-second (or however long you want) timeout to check for errors
//        setTimeout(function () {
//            if (!_jsonSuccess) {
//                toastr.warning("Looks like the Twitter request failed", "TwitterTimeline");
//            }
//        }, 5000);

        return false; //So page doesn't scroll
    }

    function makeUnselectable(node) {
        if (node.nodeType == 1) {
            node.unselectable = true;
        }
        var child = node.firstChild;
        while (child) {
            makeUnselectable(child);
            child = child.nextSibling;
        }
    }

    var resizeTimerID = null;
    $('body').resize(function () {
        if (resizeTimerID == null) {
            resizeTimerID = window.setTimeout(function () {
                resizeTimerID = null;
                timeLine.layout();
            }, 500);
        }
    });

    function replaceUrlWithHtmlLinks(text) {
        var exp = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;
        return text.replace(exp, "<a href='$1' target='_blank'>$1</a>");
    }

    function replaceHandlesWithHtmlLinks(text) {
        var exp = /@([A-Za-z0-9_]+)/ig;
        //return text.replace(exp, "<a href='http://twitter.com/$1' target='_blank'>$1</a>");
        return text.replace(exp, "<a href=\"#\" onclick=\"TwitTime.mergeTweets('$1')\">@$1</a>");
    }

    var resizeTimerID = null;
    function onResize() {
        if (resizeTimerID == null) {
            resizeTimerID = window.setTimeout(function () {
                resizeTimerID = null;
                timeLine.layout();
            }, 500);
        }
    }

    function scrollLeft(jump) {
        if (jump) {
            //timeLine.getBand(0).setMaxVisibleDate(timeLine.getBand(0).getMinVisibleDate());
            timeLine.getBand(0).setCenterVisibleDate(timeLine.getBand(0).getMinVisibleDate());
        } else {
            DeveloperCaster.Animate({
                length: 500,
                freq: 50,
                start: timeLine.getBand(0).getCenterVisibleDate().getTime(),
                end: timeLine.getBand(0).getMinVisibleDate().getTime(),
                func: function (time) { timeLine.getBand(0).setCenterVisibleDate((new Date()).setTime(time)); },
                callback: function () {
                    //timeLine.getBand(0).setCenterVisibleDate(timeLine.getBand(0).getMinVisibleDate());
                }
            });
        }
    }

    function scrollRight(jump) {
        if (jump) {
            //timeLine.getBand(0).setMinVisibleDate(timeLine.getBand(0).getMaxVisibleDate());
            timeLine.getBand(0).setCenterVisibleDate(timeLine.getBand(0).getMaxVisibleDate());
        } else {
            DeveloperCaster.Animate({
                length: 500,
                freq: 50,
                start: timeLine.getBand(0).getCenterVisibleDate().getTime(),
                end: timeLine.getBand(0).getMaxVisibleDate().getTime(),
                func: function (time) { timeLine.getBand(0).setCenterVisibleDate((new Date()).setTime(time)); },
                callback: function () {
                    //timeLine.getBand(0).setCenterVisibleDate(timeLine.getBand(0).getMaxVisibleDate());
                }
            });
        }
    }

    function scrollStart(jump) {
        if (jump) {
            timeLine.getBand(0).setMinVisibleDate(_startDate);
        } else {
            DeveloperCaster.Animate({
                length: 1000,
                freq: 50,
                start: timeLine.getBand(0).getMinVisibleDate().getTime(),
                end: _startDate.getTime(),
                func: function (time) { timeLine.getBand(0).setMinVisibleDate((new Date()).setTime(time)); },
                callback: function () {
                    //timeLine.getBand(0).setMinVisibleDate(_startDate);
                }
            });
        }
    }

    function scrollEnd(jump) {
        if (jump) {
            //Need to set to center since the last event will have text that should be visible
            timeLine.getBand(0).setCenterVisibleDate(_endDate);
        } else {
            DeveloperCaster.Animate({
                length: 1000,
                freq: 50,
                start: timeLine.getBand(0).getMaxVisibleDate().getTime(),
                end: _endDate.getTime(),
                func: function (time) { timeLine.getBand(0).setCenterVisibleDate((new Date()).setTime(time)); },
                callback: function () {
                    //timeLine.getBand(0).setMaxVisibleDate(_endDate);
                }
            });
        }
    }

    var DeveloperCaster = {
        //http://www.developercaster.com/2011/03/adding-callback-to-basic-javascript.html
        Animate: function (params) {
            var steps = Math.round(params.length / params.freq); //Step every 100 ms
            var step = (params.end - params.start) / steps;
            //console.log("from: " + params.start + ", end: " + params.end + ", steps: " + steps + ", step size: " + step);
            var setAnim = function (i, _f, delay, step) {
                setTimeout(function () { _f(i); }, (delay * step));
                //console.log("value: " + i + ", delay: " + delay + ", step: " + step + ", delay: " + (delay * step));
            }
            //Immediately execute the first step so the user gets a visual response to the button push
            setAnim(params.start + step, params.func, params.freq, 0);
            if (step < 0) {
                for (var index = steps; index > 1; index--) {
                    setAnim(params.start + (index * step), params.func, params.freq, index);
                }
            } else if (step > 0) {
                for (var index = 2; index <= steps; index++) {
                    setAnim(params.start + (index * step), params.func, params.freq, index);
                }
            }
            //Callback
            if (typeof (params.callback) != 'undefined') {
                if ((typeof (params.callback) == 'function')) {
                    window.setTimeout(function () {
                        params.callback(); //Execute callback 
                    }, params.speed);
                }
            }

        }
    }

    //Override default time formatting for hours
    function MonkeyPatchTimeFormat() {
        Timeline.GregorianDateLabeller.prototype.defaultLabelInterval = function (date, intervalUnit) {
            var text;
            var emphasized = false;

            date = Timeline.DateTime.removeTimeZoneOffset(date, this._timeZone);

            switch (intervalUnit) {
                case Timeline.DateTime.MILLISECOND:
                    text = date.getUTCMilliseconds();
                    break;
                case Timeline.DateTime.SECOND:
                    text = date.getUTCSeconds();
                    break;
                case Timeline.DateTime.MINUTE:
                    var m = date.getUTCMinutes();
                    if (m == 0) {
                        text = date.getUTCHours() + ":00";
                        emphasized = true;
                    } else {
                        text = m;
                    }
                    break;
                case Timeline.DateTime.HOUR:
                    //SBH: Overriding default #hr notation to normal time notation
                    //text = date.getUTCHours() + "hr";
                    var hours = date.getUTCHours();
                    text = (hours == 0 ? 12 : hours); // 0h is actually 12am
                    text = text < 13 ? text : text - 12; // switch to 12hr time display
                    text = hours < 12 ? text + ":00 am" : text + ":00 pm"; // set am / pm as appropriate
                    break;
                case Timeline.DateTime.DAY:
                    text = Timeline.GregorianDateLabeller.getMonthName(date.getUTCMonth(), this._locale) + " " + date.getUTCDate();
                    break;
                case Timeline.DateTime.WEEK:
                    text = Timeline.GregorianDateLabeller.getMonthName(date.getUTCMonth(), this._locale) + " " + date.getUTCDate();
                    break;
                case Timeline.DateTime.MONTH:
                    var m = date.getUTCMonth();
                    if (m != 0) {
                        text = Timeline.GregorianDateLabeller.getMonthName(m, this._locale);
                        break;
                    } // else, fall through
                case Timeline.DateTime.YEAR:
                case Timeline.DateTime.DECADE:
                case Timeline.DateTime.CENTURY:
                case Timeline.DateTime.MILLENNIUM:
                    var y = date.getUTCFullYear();
                    if (y > 0) {
                        text = date.getUTCFullYear();
                    } else {
                        text = (1 - y) + "BC";
                    }
                    emphasized =
                                (intervalUnit == Timeline.DateTime.MONTH) ||
                                (intervalUnit == Timeline.DateTime.DECADE && y % 100 == 0) ||
                                (intervalUnit == Timeline.DateTime.CENTURY && y % 1000 == 0);
                    break;
                default:
                    text = date.toUTCString();
            }
            return { text: text, emphasized: emphasized };
        }
    }

    var hvm;
    function InitializeList() {
        hvm = new HandlesViewModel(_handles);
        ko.applyBindings(hvm);
    }

    function HandlesViewModel(handles) {
        var self = this;
        self.handles = ko.observableArray(handles);
        self.currentUser = ko.observable(handles[0].user);
        //http://www.knockmeout.net/2012/04/knockoutjs-performance-gotcha.html
        self.addHandle = function (handle) {
            self.handles.push(handle);
        }
        self.selectItem = function (handle) {
            self.currentUser(handle.user);
            return false;
        }

        self.handleCount = ko.computed(function () { return self.handles().length; });

        //        self.sortFunction = function (a, b) {
        //            return a.handle.toLowerCase() > b.handle.toLowerCase() ? 1 : -1;
        //        };
        //        self.sortedHandles = ko.dependentObservable(function () {
        //            return self.handles.slice().sort(self.sortFunction);
        //        }, self);
    }

    /* Sample user, interesting fields
    created_at
    "Wed Aug 20 18:41:07 +0000 2008"

    default_profile
    true

    default_profile_image
    false

    description
    "Chronic Procrastinator. Music Maniac. Minor Geek."

    favourites_count
    32

    followers_count
    173

    following
    null

    friends_count
    106

    location
    "San Jose, CA"

    name
    "Dhruv Vemula"

    profile_background_color
    "C0DEED"

    profile_background_image_url
    "http://a0.twimg.com/images/themes/theme1/bg.png"

    profile_background_image_url_https
    "https://si0.twimg.com/images/themes/theme1/bg.png"

    profile_background_tile
    false

    profile_image_url
    "http://a0.twimg.com/pro...gavt2yepsya_normal.jpeg"

    profile_image_url_https
    "https://si0.twimg.com/p...gavt2yepsya_normal.jpeg"

    profile_link_color
    "0084B4"

    profile_sidebar_border_color
    "C0DEED"

    profile_sidebar_fill_color
    "DDEEF6"

    profile_text_color
    "333333"

    screen_name
    "dhruvtv"

    url
    "http://blog.dhruvvemula.com"
    */


    return {
        getTwitterTimeline: getTwitterTimeline,
        mergeTweets: mergeTweets,
        handles: _handles,
        initializelist: InitializeList,
        onresize: onResize,
        scrollLeft: scrollLeft,
        scrollRight: scrollRight,
        scrollStart: scrollStart,
        scrollEnd: scrollEnd
    }
} ();