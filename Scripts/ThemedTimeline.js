/*==================================================
* Keeling Design Aurora Timeline
* http://www.keelingdesign.com/simile/aurora.html
*==================================================
*/
var tl;
function onLoad() {
    var bandInfos = [
        Timeline.createBandInfo({
            width: "70%",
            intervalUnit: Timeline.DateTime.MONTH,
            intervalPixels: 75
        }),
        Timeline.createBandInfo({
            width: "30%",
            intervalUnit: Timeline.DateTime.YEAR,
            intervalPixels: 200
        })
    ];
    tl = Timeline.create(document.getElementById("my-timeline"), bandInfos);
}
var resizeTimerID = null;
function onResize() {
    if (resizeTimerID == null) {
        resizeTimerID = window.setTimeout(function () {
            resizeTimerID = null;
            tl.layout();
        }, 500);
    }
}
function onLoad() {
    var bandInfos = [
        Timeline.createBandInfo({
            width: "70%",
            intervalUnit: Timeline.DateTime.MONTH,
            intervalPixels: 75
        }),
        Timeline.createBandInfo({
            width: "30%",
            intervalUnit: Timeline.DateTime.YEAR,
            intervalPixels: 200
        })
    ];
    bandInfos[1].syncWith = 0;
    bandInfos[1].highlight = true;
    tl = Timeline.create(document.getElementById("my-timeline"), bandInfos);
}
function onLoad() {
    var eventSource = new Timeline.DefaultEventSource();
    var bandInfos = [
        Timeline.createBandInfo({
            eventSource: eventSource,
            date: "july 24 2001 00:00:00 GMT",
            width: "70%",
            intervalUnit: Timeline.DateTime.MONTH,
            intervalPixels: 75
        }),
        Timeline.createBandInfo({
            eventSource: eventSource,
            date: "july 24 2001 00:00:00 GMT",
            width: "30%",
            intervalUnit: Timeline.DateTime.YEAR,
            intervalPixels: 200
        })
    ];
    bandInfos[1].syncWith = 0;
    bandInfos[1].highlight = true;
    tl = Timeline.create(document.getElementById("my-timeline"), bandInfos);
    Timeline.loadXML("aurora.xml", function (xml, url) { eventSource.loadXML(xml, url); });
}
Timeline.Graphics.createMessageBubble = function (doc) {
    var containerDiv = doc.createElement("div");
    if (Timeline.Graphics.pngIsTranslucent) {
        var topDiv = doc.createElement("div");
        topDiv.style.height = "33px";
        topDiv.style.background = "images/message-top-left.png) top left no-repeat";
        topDiv.style.paddingLeft = "44px";
        containerDiv.appendChild(topDiv);
        var topRightDiv = doc.createElement("div");
        topRightDiv.style.height = "33px";
        topRightDiv.style.background = "url(" + Timeline.urlPrefix + "images/message-top-right.png) top right no-repeat";
        topDiv.appendChild(topRightDiv);
        var middleDiv = doc.createElement("div");
        middleDiv.style.background = "url(" + Timeline.urlPrefix + "images/message-left.png) top left repeat-y";
        middleDiv.style.paddingLeft = "44px";
        containerDiv.appendChild(middleDiv);
        var middleRightDiv = doc.createElement("div");
        middleRightDiv.style.background = "url(" + Timeline.urlPrefix + "images/message-right.png) top right repeat-y";
        middleRightDiv.style.paddingRight = "44px";
        middleDiv.appendChild(middleRightDiv);
        var contentDiv = doc.createElement("div");
        middleRightDiv.appendChild(contentDiv);
        var bottomDiv = doc.createElement("div");
        bottomDiv.style.height = "55px";
        bottomDiv.style.background = "url(" + Timeline.urlPrefix + "images/message-bottom-left.png) bottom left no-repeat";
        bottomDiv.style.paddingLeft = "44px";
        containerDiv.appendChild(bottomDiv);
        var bottomRightDiv = doc.createElement("div");
        bottomRightDiv.style.height = "55px";
        bottomRightDiv.style.background = "url(" + Timeline.urlPrefix + "images/message-bottom-right.png) bottom right no-repeat";
        bottomDiv.appendChild(bottomRightDiv);
    } else {
        containerDiv.style.border = "2px solid #7777AA";
        containerDiv.style.padding = "20px";
        containerDiv.style.background = "white";
        Timeline.Graphics.setOpacity(containerDiv, 90);
        var contentDiv = doc.createElement("div");
        containerDiv.appendChild(contentDiv);
    }
    return {
        containerDiv: containerDiv,
        contentDiv: contentDiv
    };
};
