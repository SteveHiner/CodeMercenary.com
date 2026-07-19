
/*==================================================
* Keeling Design Aurora Theme
*==================================================
*/
Timeline.MyNewTheme = Timeline.ClassicTheme;
Timeline.MyNewTheme._Impl = function () {
    this.firstDayOfWeek = 0; // Sunday
    this.ether = {
        backgroundColors: [
            "",
            "",
            "",
            ""
        ],
        highlightColor: "white",
        highlightOpacity: 20,
        interval: {
            line: {
                show: true,
                color: "white",
                opacity: 25
            },
            weekend: {
                color: "#FFFFE0",
                opacity: 30
            },
            marker: {
                hAlign: "Bottom",
                hBottomStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-bottom";
                },
                hBottomEmphasizedStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-bottom-emphasized";
                },
                hTopStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-top";
                },
                hTopEmphasizedStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-top-emphasized";
                },
                vAlign: "Right",
                vRightStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-right";
                },
                vRightEmphasizedStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-right-emphasized";
                },
                vLeftStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-left";
                },
                vLeftEmphasizedStyler: function (elmt) {
                    elmt.className = "timeline-ether-marker-left-emphasized";
                }
            }
        }
    };
    this.event = {
        track: {
            offset: 0.5, // em sets top margin of the time band
            height: 2.5, // em, sets height of the event div
            gap: 1 // em, sets margin between events
        },
        instant: { // set isDuration="false" in XML file
            icon: "images/x_hover.png",
            lineColor: "", // removed to assign id
            impreciseColor: "", // removed to assign id
            impreciseOpacity: 50, // color opacity, not text opacity
            showLineForNoText: true
        },
        duration: { // no icon
            color: "#333366", // div bkg color
            opacity: 20, // color opacity, not text opacity
            impreciseColor: "#333366",
            impreciseOpacity: 20
        },
        label: {
            insideColor: "black", // ?
            outsideColor: "white", // color of event text
            width: 200 // px, width of the event div
        },
        highlightColors: [
            "#FFFF00",
            "#FFC000",
            "#FF0000",
            "#0000FF"
        ],
        bubble: {
            width: 250, // px
            height: 150, // px
            titleStyler: function (elmt) {
                elmt.className = "timeline-event-bubble-title";
            },
            bodyStyler: function (elmt) {
                elmt.className = "timeline-event-bubble-body";
            },
            imageStyler: function (elmt) {
                elmt.className = "timeline-event-bubble-image";
            },
            wikiStyler: function (elmt) {
                elmt.className = "timeline-event-bubble-wiki";
            },
            timeStyler: function (elmt) {
                elmt.className = "timeline-event-bubble-time";
            }
        }
    };
};
