(() => {
  const {gsap, ScrollTrigger} = window;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add({
    motion: "(prefers-reduced-motion: no-preference)",
    wide: "(min-width: 781px) and (min-height: 580px)",
    pointer: "(hover: hover) and (pointer: fine)"
  }, (context) => {
    const {conditions} = context;
    if (!conditions.motion) return;

    document.documentElement.classList.add("motion-active");
    gsap.fromTo(".scroll-progress", {scaleX: 0}, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {start: 0, end: "max", scrub: true}
    });

    function reveal(target, trigger) {
      gsap.fromTo(target, {y: 32, opacity: .55}, {
        y: 0,
        opacity: 1,
        ease: "power3.out",
        duration: .7,
        stagger: .12,
        scrollTrigger: {trigger, start: "top 92%", once: true}
      });
    }

    document.querySelectorAll(".reveal:not(.manifest-title)").forEach((element) => reveal(element, element));
    for (const frame of conditions.wide ? document.querySelectorAll("[data-scroll-frame]") : []) {
      gsap.fromTo(frame.querySelector("img"), {scale: 1.18, yPercent: -6}, {
        scale: 1.18,
        yPercent: 6,
        ease: "none",
        scrollTrigger: {trigger: frame, start: "top bottom", end: "bottom top", scrub: .65}
      });
    }

    for (const section of document.querySelectorAll("[data-texture]")) {
      gsap.fromTo(section, {"--texture-shift": "-7%"}, {
        "--texture-shift": "7%",
        ease: "none",
        scrollTrigger: {trigger: section, start: "top bottom", end: "bottom top", scrub: .6}
      });
    }

    const studioProcess = document.querySelector(".process-layout");
    if (studioProcess) {
      reveal(studioProcess.querySelectorAll(".process-frame, .process-info"), studioProcess);
    }

    const studyPreview = document.querySelector(".study-preview");
    const studies = document.querySelector(".studies");
    const refreshStudies = () => ScrollTrigger.refresh(true);
    studies?.addEventListener("toggle", refreshStudies, true);
    context.add("changeStudy", () => {
      const image = studyPreview.querySelector(".study-image[aria-hidden=false]");
      gsap.fromTo(image, {clipPath: "polygon(0 0, 78% 0, 60% 100%, 0 100%)"}, {
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
        duration: .58,
        ease: "power3.out",
        overwrite: "auto"
      });
    });
    studyPreview?.addEventListener("studychange", context.changeStudy);

    const hero = document.querySelector(".hero");
    const cleanupCampaign = hero && animateCampaign(context, hero, reveal);
    return () => {
      document.documentElement.classList.remove("motion-active");
      studyPreview?.removeEventListener("studychange", context.changeStudy);
      studies?.removeEventListener("toggle", refreshStudies, true);
      if (cleanupCampaign) cleanupCampaign();
    };
  });

  function animateCampaign(context, hero, reveal) {
    const {conditions} = context;
    const header = document.querySelector(".header");
    const campaign = hero.parentElement;
    const initialMask = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
    const finalMask = conditions.wide
      ? "polygon(21% 12%, 93% 4%, 96% 86%, 33% 96%)"
      : "polygon(4% 9%, 100% 0%, 96% 94%, 10% 100%)";

    gsap.timeline({
      defaults: {ease: "none", duration: .86},
      scrollTrigger: {
        trigger: campaign,
        start: () => {
          const pinTop = Math.min(header.offsetHeight, innerHeight - hero.offsetHeight);
          hero.style.setProperty("--campaign-pin-top", pinTop + "px");
          return Math.max(0, campaign.getBoundingClientRect().top + scrollY - pinTop);
        },
        end: () => "+=" + Math.max(1, campaign.offsetHeight - hero.offsetHeight),
        scrub: true,
        invalidateOnRefresh: true
      }
    })
      .fromTo(".hero-media", {clipPath: initialMask}, {clipPath: finalMask}, 0)
      .fromTo(".hero-photo", {scale: 1}, {scale: conditions.wide ? 1.19 : 1.11, yPercent: 4}, 0)
      .to(".hero h1 > span:first-child", {xPercent: conditions.wide ? -3 : -2}, 0)
      .to(".hero h1 > span:last-child", {xPercent: conditions.wide ? 9 : 4}, 0)
      .to(".hero-grid", {opacity: .2, duration: 1}, 0);

    gsap.fromTo(".manifest-title .title-line", {yPercent: 108, skewY: -5}, {
      yPercent: 0,
      skewY: 0,
      ease: "power3.out",
      duration: .85,
      stagger: .13,
      scrollTrigger: {trigger: ".manifest-title", start: "top 91%", once: true}
    });

    const hardware = document.querySelector(".motion-object");
    gsap.fromTo(hardware.querySelector("img"), {rotation: -21, rotationY: -30, scale: .84}, {
      rotation: 30,
      rotationY: 29,
      scale: 1.04,
      ease: "none",
      scrollTrigger: {trigger: hardware, start: "top bottom", end: "bottom top", scrub: .55}
    });
    gsap.fromTo(".drafting", {rotation: -8, scale: .93}, {
      rotation: 7,
      scale: 1.01,
      ease: "none",
      scrollTrigger: {trigger: hardware, start: "top bottom", end: "bottom top", scrub: .55}
    });

    reveal(".products > article", ".products");

    gsap.fromTo(".look-heading", {x: 20, opacity: .65}, {
      x: 0,
      opacity: 1,
      ease: "power2.out",
      scrollTrigger: {trigger: ".look-layout", start: "top 92%", end: "top 51%", scrub: .45}
    });
    if (conditions.wide) {
      gsap.fromTo(".look-frame", {clipPath: "inset(4% 7% 8% 7%)"}, {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: {trigger: ".look-frame", start: "top bottom", end: "top 57%", scrub: .3}
      });
    }

    const lookImage = document.querySelector("#look-image");
    context.add("changeLook", ({detail}) => {
      if (!conditions.wide) ScrollTrigger.refresh(true);
      const from = detail.direction > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
      const lookPanels = lookImage.parentElement.querySelectorAll("img:not([hidden])");
      gsap.fromTo(lookPanels, {clipPath: from, scale: conditions.wide ? 1.045 : 1}, {
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1,
        duration: .54,
        stagger: .085,
        ease: "power3.out",
        overwrite: true
      });
      gsap.fromTo("#look-caption", {y: 7, opacity: .55}, {
        y: 0, opacity: 1, duration: .4, ease: "power2.out", overwrite: true
      });
    });
    const changeLook = context.changeLook;
    lookImage.addEventListener("lookchange", changeLook);

    const tiltX = conditions.pointer && gsap.quickTo(hardware, "rotationX", {duration: .45, ease: "power3"});
    const tiltY = conditions.pointer && gsap.quickTo(hardware, "rotationY", {duration: .45, ease: "power3"});
    const tiltHardware = (event) => {
      const bounds = hardware.getBoundingClientRect();
      tiltX((.5 - (event.clientY - bounds.top) / bounds.height) * 14);
      tiltY(((event.clientX - bounds.left) / bounds.width - .5) * 20);
    };
    const resetHardware = () => { tiltX(0); tiltY(0); };
    if (conditions.pointer) {
      gsap.set(hardware, {transformPerspective: 850});
      hardware.addEventListener("pointermove", tiltHardware);
      hardware.addEventListener("pointerleave", resetHardware);
    }

    return () => {
      hero.style.removeProperty("--campaign-pin-top");
      lookImage.removeEventListener("lookchange", changeLook);
      hardware.removeEventListener("pointermove", tiltHardware);
      hardware.removeEventListener("pointerleave", resetHardware);
    };
  }

  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
