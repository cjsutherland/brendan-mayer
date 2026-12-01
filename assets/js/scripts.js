$(document).ready(function() {
	
	/*============================================
	Page Preloader
	==============================================*/
	
	$('#page-loader span').animate({'width':'100%'},10000);
	
	$(window).load(function(){
		$('#page-loader span').stop().animate({'width':'100%'},500,function(){
			$('#page-loader').fadeOut(500, function() {
                var tallest = 0;

                $(".tourcard").each(function() {
                    if ( $(this).height() > tallest ) { tallest = $(this).height() }
                });
                
                $(".tourcard").css("height",tallest+"px").css("max-height",tallest+"px").css("min-height",tallest+"px")
            });
		});
		
	});	
	
	
	/*============================================
	Header
	==============================================*/
	
	var speed = $('.header-slider').data('speed') ? parseInt($('.header-slider').data('speed'),10) : 3000;
	
	$('.header-slider').flexslider({
		animation: "fade",
		directionNav: false,
		controlNav: false,
		slideshowSpeed: speed,
		animationSpeed: 400,
		pauseOnHover:false,
		pauseOnAction:false,
		smoothHeight: false,
		slideshow:false
	});
	
	$(window).load(function(){
		if($('.header-slider').length){
			$('.header-slider').flexslider('play');
		}
	});
	
	/*============================================
	Navigation Functions
	==============================================*/
	if ($(window).scrollTop()< 10){
		$('#main-nav').removeClass('is-sticky');
	}
	else{
		$('#main-nav').addClass('is-sticky');    
	}

	$(window).scroll(function(){
		if ($(window).scrollTop()< 10){
			$('#main-nav').removeClass('is-sticky');
		}
		else{
			$('#main-nav').addClass('is-sticky');    
		}
	});
	
	/*============================================
	ScrollTo Links
	==============================================*/
	$('a.scrollto').click(function(e){
		e.preventDefault();
		var target =$(this).attr('href');
		$('html, body').stop().animate({scrollTop: $(target).offset().top}, 1600, 'easeInOutExpo',
			function(){window.location.hash =target;});
			
		if ($('.navbar-collapse').hasClass('in')){
			$('.navbar-collapse').removeClass('in').addClass('collapse');
		}
	});
 
	
	/*============================================
	Filter Projects
	==============================================*/
	$('#filter-works a').click(function(e){
		e.preventDefault();
		
		if($('#project-preview').hasClass('open')){
			closeProject();
		}
		
		$('#filter-works li').removeClass('active');
		$(this).parent('li').addClass('active');

		var category = $(this).attr('data-filter');

		$('.project-item').each(function(){
			if($(this).is(category)){
				$(this).removeClass('filtered');
			}
			else{
				$(this).addClass('filtered');
			}

			$('#projects-container').masonry('reload');
		});

		scrollSpyRefresh();
		waypointsRefresh();
		setTimeout(function(){
			$(window).trigger('resize');
		},500);
	});
 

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
				
			//$('#project-slider').flexslider('destroy');
			$('#project-slider').empty();
			
			scrollSpyRefresh();
			waypointsRefresh();
			
		},300);
		
		setTimeout(function(){
			$(window).trigger('resize');
		},800);
		
	}
	
	$('.close-preview').click(function(){
		closeProject();
	})
	
 
	/*============================================
	Placeholder Detection
	==============================================*/
	if (!Modernizr.input.placeholder) {
		$('html').addClass('no-placeholder');
	}

	/*============================================
	Video functions
	==============================================*/
	if($('.video-container').length) $('.video-container').fitVids();

	$('.video-bg.load').each(function(){
		var $this = $(this),
			video = $this.data('video').split('.')[0];
			
		$('<source>').attr({type:'video/mp4',src:video+'.mp4'}).appendTo($this);
		$('<source>').attr({type:'video/webm',src:video+'.webm'}).appendTo($this);
		$('<source>').attr({type:'video/ogg; codecs=&quot;theora, vorbis&quot;',src:video+'.ogg'}).appendTo($this);
		
	})
		
	$(window).load(function(){
		$('.video-bg').each(function(){
			var $this = $(this),
				video = $this.data('video').split('.')[0];
				
			$('<source>').attr({type:'video/mp4',src:video+'.mp4'}).appendTo($this);
			$('<source>').attr({type:'video/webm',src:video+'.webm'}).appendTo($this);
			$('<source>').attr({type:'video/ogg; codecs=&quot;theora, vorbis&quot;',src:video+'.ogg'}).appendTo($this);
			
		})
	})
	/*============================================
	Resize Functions
	==============================================*/
	$(window).resize(function(){
	
		if($('#projects-container').length){
			$('#projects-container').masonry('reload');
		}
		
		scrollSpyRefresh();
		waypointsRefresh();
		
	});
	
	/*============================================
	Refresh scrollSpy function
	==============================================*/
	function scrollSpyRefresh(){
		setTimeout(function(){
			$('body').scrollspy('refresh');
		},1000);
		
	}

	/*============================================
	Refresh waypoints function
	==============================================*/
	function waypointsRefresh(){
		setTimeout(function(){
			$.waypoints('refresh');
		},1000);
	}
	
	/*============================================
	Contact Form
	==============================================*/
    
    //$('#contact-form').submit(function() {
	
 
	
    
	
});	