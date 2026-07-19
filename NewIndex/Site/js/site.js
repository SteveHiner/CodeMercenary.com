GP = function () {
    var _jsonSuccess = false;
    function init() {
        //toastr.info("Pulling projects", "Steve Hiner");
        var url = 'index.json';
        $.getJSON(url, function (data) {
            _jsonSuccess = true;
            //toastr.info("Got " + data.Projects.length + " projects for " + data.Name, "Steve Hiner");
            
            var dvm = new DataViewModel(data);
            ko.applyBindings(dvm);
        })
        .success(function () { _jsonSuccess = true; /* toastr.success("Done", "Steve Hiner"); */ })
        .error(function () { toastr.error("Unexpected error", "Steve Hiner"); });
    }

    function DataViewModel(data) {
        var self = this;
        self.Name = ko.observable(data.Name);
        self.Description = ko.observable(data.Description);
        self.Projects = ko.observableArray(data.Projects);
        self.currentProject = ko.observable(data.Projects[0]);
        //http://www.knockmeout.net/2012/04/knockoutjs-performance-gotcha.html
        self.selectItem = function (project) {
            self.currentProject(project);
            return false;
        }

        //        self.sortFunction = function (a, b) {
        //            return a.handle.toLowerCase() > b.handle.toLowerCase() ? 1 : -1;
        //        };
        //        self.sortedHandles = ko.dependentObservable(function () {
        //            return self.handles.slice().sort(self.sortFunction);
        //        }, self);
    }

    return {
        init: init
    }
}();