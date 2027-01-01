$(function () {

  // دالة إشعار آمنة: تستخدم Toastr إن وجدت، وإلا تعرض إشعار بنفس ستايل الموقع
  function notify(type, msg) {
    if (window.toastr) {
      toastr.options = {
        closeButton: true,
        progressBar: true,
        positionClass: "toast-top-right",
        timeOut: 2500
      };
      toastr[type](msg);
      return;
    }

    // بديل احتياطي يظهر دائمًا
    var color = (type === "error") ? "#e74c3c" : "#51a351";
    var $box = $('<div class="dya-fallback-toast"></div>')
      .text(msg)
      .css({
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 99999,
        background: (type === "error") ? "#c0392b" : "#51a351",
        color: "#fff",
        border: "1px solid " + color,
        borderLeft: "4px solid " + color,
        padding: "12px 18px",
        borderRadius: "8px",
        fontFamily: "Inter, sans-serif",
        fontSize: "14px",
        boxShadow: "0 4px 15px rgba(0,0,0,.5)"
      });
    $("body").append($box);
    setTimeout(function () { $box.fadeOut(300, function () { $(this).remove(); }); }, 2500);
  }

  // قائمة الجوال
  $(document).on("click", "#mobileToggle", function () {
    $("#mobileMenu").toggleClass("show");
  });

  // مودال المعرض
  $(document).on("click", ".gallery-card", function () {
    $("#modalLotMeta").html($(this).data("lot"));
    $("#modalLotTitle").text($(this).data("title"));
    $("#modalLotPrice").text($(this).data("price"));
    $("#modalLotImg").attr("src", $(this).data("img"));
    var m = document.getElementById("lotModal");
    if (m && window.bootstrap) bootstrap.Modal.getOrCreateInstance(m).show();
  });

  // زر Place Bid
  $(document).on("click", ".btn-bid, #modalPlaceBid", function (e) {
    e.stopPropagation();
    var lot = $(this).data("lot") || $("#modalLotTitle").text().trim() || "Lot";
    var $p = $(this).closest(".gallery-card-footer, .lot-footer").find(".bid-price");
    if ($p.length) {
      var num = (parseInt($p.text().replace(/[^0-9]/g, ""), 10) || 0) + 500;
      $p.text("$" + num.toLocaleString("en-US"));
    }
    notify("success", "Your bid was placed on: " + lot);

    if (this.id === "modalPlaceBid") {
      var m = document.getElementById("lotModal");
      if (m && window.bootstrap) {
        var inst = bootstrap.Modal.getInstance(m);
        if (inst) inst.hide();
      }
    }
  });

  // نوافذ Ajax (Auction Rules / Consign)
  $(document).on("click", "[data-ajax-url]", function (e) {
    e.preventDefault();
    var url = $(this).data("ajax-url");
    var title = $(this).data("ajax-title") || "Info";

    if ($("#ajaxInfoModal").length === 0) {
      $("body").append(
        '<div class="modal fade" id="ajaxInfoModal" tabindex="-1">' +
          '<div class="modal-dialog modal-dialog-centered">' +
            '<div class="modal-content bg-dark text-white p-4" style="border:1px solid #D6B24C">' +
              '<div class="d-flex justify-content-between align-items-center mb-3">' +
                '<h4 id="ajaxModalTitle" style="color:#D6B24C;font-family:Playfair Display,serif"></h4>' +
                '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>' +
              '</div>' +
              '<div id="ajaxModalBody">Loading...</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    $("#ajaxModalTitle").text(title);
    $("#ajaxModalBody").html("Loading...");
    if (window.bootstrap) {
      bootstrap.Modal.getOrCreateInstance(document.getElementById("ajaxInfoModal")).show();
    }

    $.get(url, function (data) {
      $("#ajaxModalBody").html(data);
    }).fail(function () {
      $("#ajaxModalBody").html("<p style='color:red'>Failed to load.</p>");
    });
  });

  // Contact form
  $(document).on("submit", "#contactForm", function (e) {
    e.preventDefault();
    notify("success", "Your message has been sent successfully!");
    this.reset();
  });

  // Login form
  $(document).on("submit", "#loginForm", function (e) {
    e.preventDefault();
    notify("success", "Welcome back! Redirecting...");
    setTimeout(function () {
      window.location.href = "index.html";
    }, 1200);
  });

  // Sign Up form
  $(document).on("submit", "#signupForm", function (e) {
    e.preventDefault();

    var name = $("#signupName").val() || "";
    var email = $("#signupEmail").val() || "";
    var pass = $("#signupPassword").val() || "";
    var confirm = $("#signupConfirm").val() || "";

    if (name.trim().length < 3) {
      notify("error", "Please enter your full name (3+ letters)");
      return;
    }
    if (email.indexOf("@") === -1) {
      notify("error", "Please enter a valid email");
      return;
    }
    if (pass.length < 6) {
      notify("error", "Password must be at least 6 characters");
      return;
    }
    if (pass !== confirm) {
      notify("error", "Passwords do not match");
      return;
    }

    notify("success", "Account created successfully!");
    setTimeout(function () {
      window.location.href = "login.html";
    }, 1200);
  });

});

/* ===== تشغيل WowSlider ===== */
var $ws = $("#wowslider-container1");
if ($ws.length) {
  var $wsTrack = $ws.find(".ws_images ul");
  var $wsSlides = $wsTrack.children("li");
  var $wsDots = $ws.find(".ws_bullets a");
  var wsTotal = $wsSlides.length;
  var wsCurrent = 0;
  var wsTimer = null;

  function wsGoTo(index) {
    wsCurrent = (index + wsTotal) % wsTotal;
    $wsTrack.css("transform", "translateX(-" + (wsCurrent * 100) + "%)");
    $wsDots.removeClass("active").eq(wsCurrent).addClass("active");
  }

  function wsStartAuto() {
    clearInterval(wsTimer);
    wsTimer = setInterval(function () {
      wsGoTo(wsCurrent + 1);
    }, 4000);
  }

  $ws.find(".ws_next").on("click", function (e) {
    e.preventDefault();
    wsGoTo(wsCurrent + 1);
    wsStartAuto();
  });

  $ws.find(".ws_prev").on("click", function (e) {
    e.preventDefault();
    wsGoTo(wsCurrent - 1);
    wsStartAuto();
  });

  $wsDots.on("click", function (e) {
    e.preventDefault();
    wsGoTo(parseInt($(this).data("slide"), 10) || 0);
    wsStartAuto();
  });

  wsGoTo(0);
  wsStartAuto();
}