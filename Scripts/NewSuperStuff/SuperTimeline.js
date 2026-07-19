/// <reference path="themoviedb.js" />
/// <reference path="toastr.js" />
/// <reference path="knockout-2.3.0.js" />
/// <reference path="http://simile.mit.edu/timeline/api/timeline-api.js" />

SuperTime = function () {
    var _id = "my-timeline";
    var timeLine;
    var _startDate, _endDate;
    var eventSource = new Timeline.DefaultEventSource();
    var bandInfos;
    var _initialized = false;
    var _genres = [];
    var _jsonSuccess;
    function getSuperTimeline(divId) {
        toastr.info("Loading Movies", "Super Timeline");

        if (divId)
            _id = divId;

        GetMovies(1);
    }

    function GetMovies(page) {
        if (!page)
            page = 1;
        //https://www.themoviedb.org/documentation/api/discover
		var start = new Date();
		var end = new Date(start.setFullYear(start.getFullYear() + 2));
        theMovieDb.discover.getMovies({
            //"primary_release_year": (new Date()).getFullYear(),
			"primary_release_date.gte": start.getMonth() + '/' + start.getDate() + '/' +  start.getFullYear(),
			"primary_release_date.lte": end.getMonth() + '/' + end.getDate() + '/' +  end.getFullYear(),
            "with_genres": 878,
            "page": page
            },
        fillMovies, function (e) {
            toastr.error("Unexpected error: " + e, "Super Timeline");
        });

        //theMovieDb.search.getMovie({ query: "Marvel" },
        //    fillMovies, function (e) {
        //        toastr.error("Unexpected error: " + e, "Super Timeline");
        //    });
    }

    function fillMovies(data) {
        data = JSON.parse(data);
        toastr.info("Page " + data.page + " of " + data.total_pages, "Super Timeline");
        if (!_initialized) {
            $("#my-timeline").fadeIn('slow');
            $("#timelinecontrols").fadeIn('slow');
            _endDate = new Date(1);
            _startDate = new Date();
            $.each(data.results, function (i, item) {
                //{
                //    "page":1,
                //    "total_pages":2,
                //    "total_results":50,
                //    "results":[
                //        {
                //            "poster_path":"\/3D1KFkkjfRhirrlLUnT4UG9DfLp.jpg",
                //            "adult":false,
                //            "overview":"An amnesiac is stranded in a desert dressed as a superhero. A young boy believes he's real.",
                //            "release_date":"2009-07-31",
                //            "genre_ids":[18],
                //            "id":229817,
                //            "original_title":"Superhero",
                //            "original_language":"en",
                //            "title":"Superhero",
                //            "backdrop_path":null,
                //            "popularity":1.000857,
                //            "vote_count":0,
                //            "video":false,
                //            "vote_average":0
                //        }
                //    ]
                //}
                var dateEvent = Date.parse(item.release_date);
                _endDate = (dateEvent > _endDate) ? (new Date(dateEvent)) : _endDate;
                _startDate = (dateEvent < _startDate) ? (new Date(dateEvent)) : _startDate;
                //var html = replaceUrlWithHtmlLinks(item.text);
                //html = replaceHandlesWithHtmlLinks(html);
                var evt = new Timeline.DefaultEventSource.Event(
                    new Date(dateEvent), //start
                    null, //end
                    null, //latestStart
                    null, //earliestEnd
                    true, //instant
                    item.title, //text //"<a href='https://www.themoviedb.org/movie/" + item.id + "'>" + item.title + "</a>"
                    item.overview //description
                );
                if (item.poster_path) {
                    //"backdrop_sizes": [
                    //  "w300",
                    //  "w780",
                    //  "w1280",
                    //  "original"
                    // ],
                    //"logo_sizes": [
                    //  "w45",
                    //  "w92",
                    //  "w154",
                    //  "w185",
                    //  "w300",
                    //  "w500",
                    //  "original"
                    //],
                    //"poster_sizes": [
                    //  "w92",
                    //  "w154",
                    //  "w185",
                    //  "w342",
                    //  "w500",
                    //  "w780",
                    //  "original"
                    //],
                    //"profile_sizes": [
                    //  "w45",
                    //  "w185",
                    //  "h632",
                    //  "original"
                    //],
                    //"still_sizes": [
                    //  "w92",
                    //  "w185",
                    //  "w300",
                    //  "original"
                    //]
                    evt._icon = theMovieDb.common.getImage({ file: item.poster_path.substr(1), size: "w92" });
                }
                eventSource.add(evt);
            });
            var theme = Timeline.getDefaultTheme();
            theme.event.bubble.height = 220;
            theme.autoWidth = true; // Set the Timeline's "width" automatically.
            // Set autoWidth on the Timeline's first band's theme,
            // will affect all bands.
            //theme.timeline_start = new Date(_startDate);
            //theme.timeline_stop = new Date(_endDate);

            bandInfos = [
                Timeline.createBandInfo({
                    trackGap: 0.2,
                    width: "92%",
                    intervalUnit: Timeline.DateTime.WEEK,
                    intervalPixels: 100,
                    eventSource: eventSource,
                    timeZone: new Date().getTimezoneOffset() / 60,
                    date: new Date(_endDate).toGMTString()
                }),
                Timeline.createBandInfo({
                    showEventText: false,
                    trackHeight: 0.5,
                    trackGap: 0.2,
                    width: "8%",
                    intervalUnit: Timeline.DateTime.MONTH,
                    intervalPixels: 100,
                    eventSource: eventSource,
                    timeZone: new Date().getTimezoneOffset() / 60,
                    date: new Date(_endDate).toGMTString()
                })
            ];

            bandInfos[1].syncWith = 0;
            bandInfos[1].highlight = true;
            MonkeyPatchTimeFormat();

            timeLine = Timeline.create(document.getElementById(_id), bandInfos, Timeline.HORIZONTAL);

            InitializeGenres();

            makeUnselectable(document.getElementById("my-timeline")); //Looks ugly when user drags timeline and it selects the text, this should fix it in most browsers

            toastr.success("Done", "Super Timeline");
            _initialized = true;
        } else {
            mergeMovies(data);
        }
        if (data.page < data.total_pages) {
            GetMovies(data.page + 1);
        }
    }

    function mergeMovies(data) {
        toastr.info("Merging", "Super Timeline");

            $.each(data.results, function (i, item) {
                var dateEvent = Date.parse(item.release_date);
                _endDate = (dateEvent > _endDate) ? (new Date(dateEvent)) : _endDate;
                _startDate = (dateEvent < _startDate) ? (new Date(dateEvent)) : _startDate;
                //var html = replaceUrlWithHtmlLinks(item.text);
                //html = replaceHandlesWithHtmlLinks(html);
                var evt = new Timeline.DefaultEventSource.Event(
                    new Date(dateEvent), //start
                    null, //end
                    null, //latestStart
                    null, //earliestEnd
                    true, //instant
                    item.title.substr(0, 47) + '...', //text
                    item.overview //description
                );
                if (item.poster_path) {
                    evt._icon = theMovieDb.common.getImage({ file: item.poster_path.substr(1), size: "w92" });
                }
                eventSource._events.add(evt);
            });
            eventSource._fire("onAddMany", []);
            timeLine.layout();

        // Set a 5-second (or however long you want) timeout to check for errors
        //setTimeout(function () {
        //    if (!_jsonSuccess) {
        //        toastr.warning("Looks like the Twitter request failed", "TwitterTimeline");
        //    }
        //}, 5000);

        //return false; //So page doesn't scroll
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
        return text.replace(exp, "<a href=\"#\" onclick=\"SuperTime.mergeMovies('$1')\">@$1</a>");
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

    var gvm;
    function InitializeGenres() {
        theMovieDb.genres.getList({}, parseGenre,
            function (e) { toastr.error("Unexpected error: " + e, "Super Timeline: Genre"); }
            );
    }

    function parseGenre(data) {
        data = JSON.parse(data);
        // { genres:[{id: 878, name: "Science Fiction"}]}
        toastr.info("Got " + data.genres.length + " genres", "Super Timeline");
        _genres = data.genres;
        gvm = new GenreViewModel(_genres);
        ko.applyBindings(gvm);
    }

    function GenreViewModel(genres) {
        var self = this;
        self.genres = ko.observableArray(genres);
        self.currentGenre = ko.observable(genres[0].id);
        //http://www.knockmeout.net/2012/04/knockoutjs-performance-gotcha.html
        self.addGenre = function (genre) {
            self.genres.push(genre);
        }
        self.selectItem = function (genre) {
            self.currentGenre(genre.id);
            return false;
        }

        self.genreCount = ko.computed(function () { return self.genres().length; });

        //        self.sortFunction = function (a, b) {
        //            return a.genres.name.toLowerCase() > b.genres.name.toLowerCase() ? 1 : -1;
        //        };
        //        self.sortedGenres = ko.dependentObservable(function () {
        //            return self.genres.slice().sort(self.sortFunction);
        //        }, self);
    }

    return {
        getSuperTimeline: getSuperTimeline,
        mergeMovies: mergeMovies,
        genres: _genres,
        initializegenres: InitializeGenres,
        onresize: onResize,
        scrollLeft: scrollLeft,
        scrollRight: scrollRight,
        scrollStart: scrollStart,
        scrollEnd: scrollEnd
    }
} ();