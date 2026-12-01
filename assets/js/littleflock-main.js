var albumsArray = [];
var calendarArray = [];
var mcThumbnailSlider;

var displayTracks = function(index) {
 
    var tracklist = "";

    $(".btn-listen").off("click");
    $(".btn-lyrics").off("click");
    $("#lfm-audio").attr("src","");    
    
    $(albumsArray[index].tracks).each( function(index, item) {   
        
        tracklist += "<tr>";
        tracklist += "<td class='lfm-player-title'>" + item.title + "</td>";
        if (item.lyrics) {
            tracklist += "<td class='lyrics lfm-player-mobile-spacer' ><button class='btn btn-block btn-lyrics' data-title=" + String.fromCharCode(34) + item.title + String.fromCharCode(34) + " data-credits='" + item.credits + "'><i class='fa fa-file-text-o'></i>Lyrics</button></td>";
            tracklist += "<td class='spacer'></td>";   
        } else {
            tracklist += "<td class='lfm-player-mobile-spacer'></td><td></td>";
        }

        if (item.previewMP3 != "") {
            tracklist += "<td class='listen lfm-player-mobile-spacer'><button class='btn btn-block btn-listen' data-url='" + item.previewMP3 + "'><i class='fa fa-play-circle'></i><span>Listen</span></button></td>";    
        } else {
            tracklist += "<td class='lfm-player-mobile-spacer'></td>";
        }
        
        tracklist += "</tr>";

    });
    
    $(".lfm-player").html("").append(tracklist);
    $(".album-title").html(albumsArray[index].title);
    $(".album-year").html("(" + albumsArray[index].year + ")"); 
    
    if (albumsArray[index].shopURL.length > 5) {
        $("#purchase-album").find("a").attr("href",albumsArray[index].shopURL);
        $("#purchase-album").css("display","block");  
    } else {
        $("#purchase-album").css("display","none");  
    }
    if (albumsArray[index].itunesURL.length > 5) {
        $("#purchase-itunes").find("a").attr("href",albumsArray[index].itunesURL);
        $("#purchase-itunes").css("display","block");  
    } else {
        $("#purchase-itunes").css("display","none");  
    }
    if (albumsArray[index].amazonURL.length > 5) {
        $("#purchase-amazon").find("a").attr("href",albumsArray[index].amazonURL);
        $("#purchase-amazon").css("display","block");  
    } else {
        $("#purchase-amazon").css("display","none");  
    }
    if (albumsArray[index].spotifyURL.length > 5) {
        $("#purchase-spotify").find("a").attr("href",albumsArray[index].spotifyURL);
        $("#purchase-spotify").css("display","block");  
    } else {
        $("#purchase-spotify").css("display","none");  
    }
    
    $(".btn-listen").on("click", function(e) { 
        lfm_playTrack(e);
    });
    $(".btn-lyrics").on("click", function(e) { 
        lfm_showLyrics(e);
    });

            
    
}

var lfm_showLyrics = function(e) {
    var q = e.target;
    if ( !$(q).is("button") ) {
        q = e.target.parentElement; 
    }
    $("#lyrics-title").html(q.dataset.title);
    $("#lyrics-credits").find("em").html(q.dataset.credits);    
    
    $.ajax({
        dataType: 'text',
        url: "assets/lyrics/" + q.dataset.title + ".txt",
        data: {},
        success: function(data, textStatus, jqXHR) {

            data = data.replace(/(?:\r\n|\r|\n)/g, '<br/>');
            $("#lyrics-content").html(data);
            
            $('.lyricmodal').modal('show');

        },
        error: function(e) {
            console.log("error!");
            console.log(e);
        }
    });

}

var lfm_playTrack = function(e) {

    var q = e.target;
    if ( !$(q).is("button") ) {
        q = e.target.parentElement; 
    }
 
    if ( $("#lfm-audio").attr("src").indexOf(q.dataset.url) > -1  ) {
        document.getElementById("lfm-audio").pause(); 
    } else {
        $(".btn-listen-playing").find("i").removeClass("fa-stop-circle").addClass("fa-play-circle");
        $(".btn-listen-playing").find("span").html("Listen");
        $(".btn-listen-playing").removeClass("btn-listen-playing");
        
        $(q).find("i").removeClass("fa-play-circle").addClass("fa-stop-circle");
        $(q).find("span").html("Stop");
        $(q).addClass("btn-listen-playing");
        $("#lfm-audio").attr("src","assets/media/albums/"+q.dataset.url);
        document.getElementById('lfm-audio').play();
    }
}

var isValidEmail = function(email)  {
    var re = /\S+@\S+\.\S+/;
    return re.test(email);
}

var fetchPictures = function() {
    
    var picHTML = "<article class='project-item <!--tags-->'><div class='img-responsive project-image' style='background-size:cover;background-image:url(assets/media/pics/<!--filename-->);'></div><div class='hover-mask'><!--<h2 class='project-title'><!--title--></h2><p><!--subtitle--></p>--><i class='fa fa-camera-retro'></i></div><div class='sr-only project-description' data-images='assets/media/pics/<!--filename-->'><p><!--desc--></p></div></article>";
    
    $.ajax({
        dataType: 'json',
        url: "assets/data/pics.json",
        data: {},
        success: function(data, textStatus, jqXHR) {             
            
            var picsArray = data.pics; 
            var html = "";
            var temp = "";
            $(picsArray).each( function(index, item) {                
                
                if (item.tags.indexOf("pic") > -1) {
                    temp = picHTML;
                    temp = temp.replace("<!--tags-->",item.tags);
                    temp = temp.replace("<!--filename-->",item.file);
                    temp = temp.replace("<!--filename-->",item.file);
                    temp = temp.replace("<!--title-->",item.title);
                    temp = temp.replace("<!--subtitle-->",item.credit);
                    html += temp;
                }
                
            });
            
            $("#projects-container").html("").append(html);
            
            fetchVideos();

        },
        error: function(e) {
            console.log("error!");
            console.log(e);
            fetchVideos();
        }
    });
}


// ---------------------------------------------------------------------------
// Videos
//
// These used to come from youtube-rss.aspx / youtube-rss2.aspx, which existed
// only to work around CORS: youtube.com/feeds/videos.xml sends no
// Access-Control-Allow-Origin header, so a browser cannot read it directly.
// A static host has no server to proxy it, so the list now lives in
// assets/data/videos.json and is maintained by hand.
// ---------------------------------------------------------------------------
var fetchVideos = function() {

    var vidHTML = "<article class='project-item video'><div class='img-responsive project-image' style='background-size:cover;background-image:url(<!--thumbnail-->);'></div><div class='hover-mask'><h2 class='project-title'><!--title--></h2><p class='project-date'><!--subtitle--></p><i class='fa fa-video-camera'></i></div><div class='sr-only project-description' data-video='<iframe width=854 height=480 src=https://www.youtube.com/embed/<!--videoid--> frameborder=0 allowfullscreen></iframe>'></div></article>";

    $.ajax({
        dataType: 'json',
        url: "assets/data/videos.json",
        cache: false,
        success: function(data) {

            var html = "";
            var list = (data && data.videos) ? data.videos : [];

            $.each(list, function(index, item) {

                if (!item || !item.id) { return; }

                var temp  = vidHTML;
                var thumb = item.thumbnail || ("https://i.ytimg.com/vi/" + item.id + "/hqdefault.jpg");

                temp = temp.replace("<!--thumbnail-->", thumb);
                temp = temp.replace("<!--title-->",     item.title    || "");
                temp = temp.replace("<!--subtitle-->",  item.subtitle || "");
                temp = temp.replace("<!--videoid-->",   item.id);

                html += temp;
            });

            $("#projects-container").append(html);

            revealProjects();
            fetchAlbums();
        },
        error: function(e) {
            console.log("Could not load assets/data/videos.json");
            console.log(e);

            revealProjects();
            fetchAlbums();
        }
    });

}


// Reveals and lays out #projects-container. Kept separate so that a failure
// loading pictures, videos or albums can never leave the grid stuck hidden.
var revealProjects = function() {
            $('#projects-container').each(function(){ //randomize
                // get current ul
                var $ul = $(this);
                // get array of list items in current ul
                var $liArr = $ul.children('article');
                // sort array of list items in current ul randomly
                $liArr.sort(function(a,b){
                      // Get a random number between 0 and 10
                      var temp = parseInt( Math.random()*10 );
                      // Get 1 or 0, whether temp is odd or even
                      var isOddOrEven = temp%2;
                      // Get +1 or -1, whether temp greater or smaller than 5
                      var isPosOrNeg = temp>5 ? 1 : -1;
                      // Return -1, 0, or +1
                      return( isOddOrEven*isPosOrNeg );
                })
                // append list items to ul
                .appendTo($ul);            
            });
            
            
            $('#projects-container').css({visibility:'visible'});

			$('#projects-container').masonry({
				itemSelector: '.project-item:not(.filtered)',
				isFitWidth: false,
				isResizable: true,
				isAnimated: !Modernizr.csstransitions,
				gutterWidth: 0
			});
            
            //scrollSpyRefresh();
			//waypointsRefresh();
            
            $('.project-item:not(.external-link)').click(function(e){
                e.preventDefault();

                var elem = $(this);

                if($('#project-preview').hasClass('open')){
                    $('#project-preview .container').animate({'opacity':0},300);

                    setTimeout(function(){
                        $('#project-slider').flexslider('destroy');
                        buildProject(elem);
                    },300);
                }else{
                    buildProject(elem);
                }

            });
    
}


var fetchAlbums = function() {
 
    $.ajax({
        dataType: 'json',
        url: "assets/data/albums.json",
        data: {},
        success: function(data, textStatus, jqXHR) {             
            
            albumsArray = data.albums;
            albumsArray = albumsArray.reverse();
            
            var allSongs = [];
            var html = "";
            
            var lis = "";
            $(albumsArray).each( function(index, item) {
                lis += "<li><a class='thumb' href='assets/images/albums/" + item.coverImage + "'></a></li>"
                
                $(item.tracks).each (function(trackindex,track){
                    var t = track.title;
                    t = t.replace(/\w\S*/g, function(txt){return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();})
                    allSongs.push(t);    
                });
                
                
            });
            $("#albumThumbnails").html("").append(lis);
            
            mcThumbnailSlider = new ThumbnailSlider(thumbnailSliderOptions);
            mcThumbnailSlider.init(0);
            
            
            //code for MOTM sobg list thingy
            allSongs.sort();

            var uniqueSongs = [];
            $.each(allSongs, function(i, el){
                if($.inArray(el, uniqueSongs) === -1) uniqueSongs.push(el);
            });

            $.each(uniqueSongs, function(i, el){
                if($.inArray(el, uniqueSongs) === -1) uniqueSongs.push(el);
                html += '<div class="motm-song"><input id="motm-' + i + '" type="checkbox" class="motm-checkbox"><label for="motm-' + i + '">' + el + '</label></div>';
            });
            
            $("#songcontainer").html(html);
 
            $(".motm-checkbox").on("change", function(e) {
                
                $("#motm-counter").html ( $(".motm-checkbox:checked").length );
                if ($(".motm-checkbox:checked").length == 15) {
                    $(".motm-checkbox:not(:checked)").attr("disabled",true);    
                } else {
                   $(".motm-checkbox:not(:checked)").attr("disabled",false);  
                }
                        
            });
             
            
            
            fetchTourDates();
            
            
            //fetchNewsletters();
            
        },
        error: function(e) {
            console.log("error!");
            console.log(e);
            //fetchNewsletters();
        }
    });
}

var fetchNewsletters = function() {
    $.ajax({
        dataType: 'html xml',
        url: "morningstar-rss.aspx",
        data: {},
        success: function(data, textStatus, jqXHR) {
            
            
            var list = "";
            var tag = "";
            $(data).find("item").each(function(index, item) {
                tag="";
                if (index == 0) {
                    tag = "<span class='latest-issue'>NEW!</span> ";
                    /*
                    var mo = $(this).find("pubDate").text();
                    var moarr = mo.split(" ");
                    $("#current-newsletter").find("a").attr("href",$(this).find("link").text()).html($(this).find("title").text());
                    $("#current-newsletter").find("span").html( "Published " + moarr[2] + ". " + moarr[1] + ", " + moarr[3]   );
                    */
                   
                }
                list += "<li> " + tag + "<a href='" + $(this).find("link").text() + "' target='_blank'>" + $(this).find("title").text() + "</a></li>";    
               

            });
 
            $("#pastissues").html("").append(list);
            fetchPress();
        },
        error: function(e) {
            console.log("error!");
            console.log(e.responseText);
            fetchPress();
        }
    });
}




var fetchPress = function() {
    $.ajax({
        dataType: 'xml',
        url: "press-scraper.aspx",
        data: {},
        success: function(data, textStatus, jqXHR) {
            
            var result = $(data).find("span").text();
            var stories = result.split("~");
            var list = "";
            
            $(stories).each(function(index, item) {
                var elements = item.split("|");
                list += "<li><a href='" + elements[2] + "' target='_blank'>" + elements[0] + "</a> <span class=newsdate>" + elements[1] + "</span></li>"; 
            });
            
 
            $("#presslinks").html("").append(list);
            fetchTourDates();
        },
        error: function(e) {
            console.log("error!");
            console.log(e.responseText);
            fetchTourDates();
        }
    });
}



var fetchTourDates = function () {
    
    var dateHTML = "<div class='col-md-3 col-sm-6 team-member tourcard'><div class='member-details'><h3><!--location--></h3><h4 class='primary'><!--date--></h4><p><!--venue--></p>"
    var dateHTMLbutton = "<a class='btn btn-cal' data-index='<!--index-->'  >More Info</a></div></div>"
    var dateHTMLbuffett = "<p style='margin-top:15px;'><em>On tour with Jimmy Buffett and the Coral Reefer Band</em></p></div></div>"
    var temp = "";
    var html = "";
    
    var calendar_json_url = "https://www.googleapis.com/calendar/v3/calendars/hjvfe9ijjn5h33efraa9s6hn2g%40group.calendar.google.com/events?alwaysIncludeEmail=true&orderBy=startTime&singleEvents=true&key=AIzaSyBLHmu491dWz1KrwEcFZel7yaS9mDHR7KY&timeMin=2026-01-01T10:00:00-07:00";
    
    
    
	
    jQuery.getJSON(calendar_json_url, function (data) {

        calendarArray = data.items;
        $(calendarArray).each(function (i, item) {

            //skip any event that has already occurred
            var startTime = item.start.dateTime || item.start.date;
            if (moment(startTime).isBefore(moment())) {
                return;
            }

            var loc = item.location;
            if (loc != undefined) {
                
                var locArr = [];
                locArr = loc.split(", ");    
                var locObj = {};

                //parse out the location, create an object, and insert it back 
                //into the array for use in the popups

                var arrlength = locArr.length;

                locObj.country = locArr[(arrlength-1)];
                //locObj.zip = locArr[(arrlength-2)].substr(locArr[(arrlength-2)].arrlength - 5);
 
                if ((locObj.country == "USA") || (locObj.country == "Canada")) {
                    locObj.location = locArr[(arrlength-3)] + ", " + locArr[(arrlength-2)].substr(0,2);  
                } else {
                    locObj.location = locArr[(arrlength-2)] + ", " + locArr[(arrlength-1)];
                    arrlength = arrlength+1;
                }


                locObj.address = locArr[(arrlength-4)];
                locObj.dateTime = item.start.dateTime;
                locObj.venue = "";
                for (var j=0; j<(arrlength-4); j++) {
                    locObj.venue += locArr[j];
                    if (i < arrlength-5) {
                        locObj.venue += ", ";     
                    }     
                }
                calendarArray[i]["locObj"] = locObj;

                temp = dateHTML;

               // if (calendarArray[i].description.indexOf("Jimmy Buffett") > -1) {
                   // temp += dateHTMLbuffett;    
                   // temp = temp.replace("tourcard","tourcard tourcard-buffett");
               // } else {
                    temp += dateHTMLbutton;   
               // }

                temp = temp.replace("<!--location-->",locObj.location);
                temp = temp.replace("<!--date-->",moment(item.start.dateTime).format("MMMM DD, YYYY") );
                temp = temp.replace("<!--venue-->",locObj.venue);
                temp = temp.replace("<!--index-->",i);
                temp = temp.replace("undefined, ","");
                html += temp;
            }
            
        });
        
        $("#date-cards").html("").append(html);

        $(".btn-cal").on("click", function(e) {
            
            var index = parseInt( $(e.currentTarget).attr("data-index") );
            $(".modal-body").find("h3").html(calendarArray[index].locObj.location);
            $(".modal-body").find("h4").html(calendarArray[index].locObj.venue);
            $(".modal-body").find(".tourdatetime").html(moment(calendarArray[index].locObj.dateTime).format("MMMM DD, YYYY") ) ;
            var des = calendarArray[index].description;
            
            
            $("#tourdate-content").html(linkify(des) );
            $('.tourdatemodal').modal('show');
        })
        

            
    });
    
 
 
    //window.setTimeout(function(){$('.promomodal').modal('hide');}, 5000);

    
}




$(document).ready(function() {
    
    $("audio").on("stop ended pause", function() {
        
        $(".btn-listen-playing").find("i").removeClass("fa-stop-circle").addClass("fa-play-circle");
        $(".btn-listen-playing").find("span").html("Listen");
        $(".btn-listen-playing").removeClass("btn-listen-playing");
    });

    $("#buttonSendMessage").on("click", function() {
        
        if ( $("#contact-zip").val().length > 0   ) {
            
            alert("Your message could not be sent.  Try emailing your message to jon.spindler@petermayer.com directly.");
            //return false;
        } else {
            //return true;
            submitContactForm(); 

        }
        
    });
    
    $("#subscribe-button").on("click", function() {        
        window.location.href = 'http://eepurl.com/1gvl5';
    });
    $("#newsletter-button").on("click", function() {        
        window.location.href = 'http://eepurl.com/1gvl5';
    });
    
    fetchPictures();
    
    


    //for MOTM song picker
    $("#motm-modal-open").on("click", function(){$('.motm-modal').modal('show');});
    $("#motm-dismiss").on("click", function(){$('.motm-modal').modal('hide');});
    $("#motm-dismiss-thanks").on("click", function(){$('.motm-thanks-modal').modal('hide');});
    
        $("#motm-castvote").on("click", function(e) {

        var votes = "";

        $(".motm-checkbox:checked").each(function(i,item){
            votes += $(item).next().html() + "|";    
        });
 
        var json = {};
            json.votes = votes;

            console.log(json)
        $.ajax({
            type: "POST",
            url: "motm/do.asp?votes=" + votes,
            contentType: "application/json; charset=utf-8", 
            success: function (xml) {
                console.log(xml);


            },
            error: function (e) {
                console.log("Error:");
                console.log(e.responseText);
            }
        });

            
            
            
        $('.motm-modal').modal('hide');
        window.setTimeout(function(){
            $('.motm-thanks-modal').modal('show');
            $(".motm-checkbox").attr("checked",false);
            $("#motm-counter").html("0");
        },550);


    });
 
});

 

var submitContactForm = function() {

    if($('#contact-form').hasClass('clicked')){
        return false;
    }

    $('#contact-form').addClass('clicked');

    var buttonCopy = $('#contact-form button').html(),
        errorMessage = $('#contact-form button').data('error-message'),
        sendingMessage = $('#contact-form button').data('sending-message'),
        okMessage = $('#contact-form button').data('ok-message'),
        hasError = false;

    $('#contact-form .error-message').remove();

    $('.requiredField').each(function() {
        if($.trim($(this).val()) == '') {
            var errorText = $(this).data('error-empty');
            $(this).parents('.controls').append('<span class="error-message" style="display:none;">'+errorText+'.</span>').find('.error-message').fadeIn('fast');
            $(this).addClass('inputError');
            hasError = true;
        } else if($(this).is("input[type='email']") || $(this).attr('name')==='email') {
            var emailReg = /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/;
            if(!emailReg.test($.trim($(this).val()))) {
                var invalidEmail = $(this).data('error-invalid');
                $(this).parents('.controls').append('<span class="error-message" style="display:none;">'+invalidEmail+'.</span>').find('.error-message').fadeIn('fast');
                $(this).addClass('inputError');
                hasError = true;
            }
        }
    });

    if(hasError) {
        $('#contact-form button').html('<i class="fa fa-times"></i>'+errorMessage);
        setTimeout(function(){
            $('#contact-form button').html(buttonCopy);
            $('#contact-form').removeClass('clicked');
        },2000);
    }
    else {
        $('#contact-form button').html('<i class="fa fa-spinner fa-spin"></i>'+sendingMessage);

        var message = "This email came via the PeterMayer.com web site.  Note: Do NOT HIT REPLY to respond to this message... start a new email document.<br/><br/>";

        message += "Name: " + $("#contact-name").val() + "<br/>";  
        message += "Email: " + $("#contact-mail").val() + "<br/>";  
        message += "Message: " + $("#contact-message").val() + "<br/>";  
        
        var recipients = [];
        recipients = $("#contact-destination").val().split(",");
        console.log(recipients);

        var emailObj = {
            "Type":"EMAIL",
            "Id":"1",
            "AlertName":"Message from BrendanMayer.com",
            "AlertBody":message,
            "AlertContact":recipients
        }

        $.ajax({
            type: "POST",
            url: "https://www.infax.com/EmailNotify/api/Email/Add",
            data: JSON.stringify(emailObj),
            contentType: "application/json; charset=utf-8", 
            success: function (xml) {
                console.log(xml);

                $('#contact-form button').html('<i class="fa fa-check"></i>'+okMessage);
                setTimeout(function(){
                    $('#contact-form button').html(buttonCopy);
                $('#contact-form').removeClass('clicked');
                },5000);

                $('#contact-form')[0].reset();


            },
            error: function (e) {
                console.log("Error:");
                console.log(e.responseText);
            }
        });



    }



} 




function buildProject(elem){
	
		var	title = elem.find('.project-title').text(),
			descr = elem.find('.project-description').html(),
			slidesHtml = '<ul class="slides">',
			elemDataCont = elem.find('.project-description');

		var hasVideo = false;
		if(elem.find('.project-description').data('video')){
			slidesHtml = slidesHtml + '<li>'+elem.find('.project-description').data('video')+'</li>';
			hasVideo = true;
		}
		
		if(elem.find('.project-description').data('images')){
			var	slides = elem.find('.project-description').data('images').split(',');
			
			for (var i = 0; i < slides.length; ++i) {
				slidesHtml = slidesHtml + '<li><img src='+slides[i]+' alt=""></li>';
			}
		}
		
		slidesHtml = slidesHtml + '</ul>';
		
		$('#project-title').text(title);
		$('#project-content').html(descr);
		$('#project-slider').html(slidesHtml);
		
		openProject(hasVideo);
	}
	
	function openProject(hasVideo){
		
		$('#project-preview').addClass('open');
		
		$('html, body').stop().animate({scrollTop: $('#filter-works').offset().top+50}, 600);
		$('#project-preview').slideDown(400);
		
		setTimeout(function(){
		
			$('#project-slider').fitVids().flexslider({
				prevText: '<i class="fa fa-angle-left"></i>',
				nextText: '<i class="fa fa-angle-right"></i>',
				animation: 'slide',
				slideshowSpeed: 3000,
				useCSS: true,
				controlNav: true, 
				pauseOnAction: false, 
				pauseOnHover: hasVideo ? false : true,
				smoothHeight: false,
				start: function(){
					if(hasVideo){$('#project-slider').find('li.clone').height(1).empty();$('#project-slider').flexslider("pause");};
					$(window).trigger('resize');
					$('#project-preview .container').animate({'opacity':1},300);
				}
			});
		},200)
	
		setTimeout(function(){
			$(window).trigger('resize');
		},800);
		
	}
	
	function closeProject(){
	
		$('#project-preview').removeClass('open');
		$('#project-preview .container').animate({'opacity':0},300);
		$('html, body').stop().animate({scrollTop: $('#filter-works').offset().top-110}, 600);
		setTimeout(function(){
			$('#project-preview').slideUp();
				
			$('#project-slider').flexslider('destroy');
			$('#project-slider').empty();
			
			//scrollSpyRefresh();
			//waypointsRefresh();
			
		},300);
		
		setTimeout(function(){
			$(window).trigger('resize');
		},800);
		
	}
	
	$('.close-preview').click(function(){
		closeProject();
	})
    
    
function linkify(inputText) {
    var replacedText, replacePattern1, replacePattern2, replacePattern3;

    //URLs starting with http://, https://, or ftp://
    replacePattern1 = /(\b(https?|ftp):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/gim;
    replacedText = inputText.replace(replacePattern1, '<a href="$1" target="_blank">[CLICK HERE]</a>');

    //URLs starting with "www." (without // before it, or it'd re-link the ones done above).
    replacePattern2 = /(^|[^\/])(www\.[\S]+(\b|$))/gim;
    replacedText = replacedText.replace(replacePattern2, '$1<a href="http://$2" target="_blank">[CLICK HERE]</a>');

    //Change email addresses to mailto:: links.
    replacePattern3 = /(([a-zA-Z0-9\-\_\.])+@[a-zA-Z\_]+?(\.[a-zA-Z]{2,6})+)/gim;
    replacedText = replacedText.replace(replacePattern3, '<a href="mailto:$1">$1</a>');

    return replacedText;
}