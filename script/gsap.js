const home = document.querySelector("#home");

function isHomeTop() {
    if (!home) return false;

    const rect = home.getBoundingClientRect();
    const isNearTop = window.scrollY <= 50;
    const isHomeVisible = rect.top < window.innerHeight && rect.bottom > 0;

    return isNearTop && isHomeVisible;
}

ScrollTrigger.create({
    id: "homePin",
    trigger: "#home",
    start: "top top",
    end: () => "+=" + window.innerHeight,
    pin: true,
    pinSpacing: false,
    invalidateOnRefresh: true
});

// 스크롤 / 마우스 커서 방지
function setInteractionLocked(locked) {
    document.body.classList.toggle("is-anim-locked", locked);
}

function preventScroll(e) {
    e.preventDefault();
}

function preventScrollKeys(e) {
    const blockedKeys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space",
        "PageUp",
        "PageDown",
        "Home",
        "End"
    ];
    if (blockedKeys.includes(e.code)) {
        e.preventDefault();
    }
}

function lockScreenAndInput() {
    setInteractionLocked(true);
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    window.addEventListener("keydown", preventScrollKeys, { passive: false });
}

function unlockScreenAndInput() {
    setInteractionLocked(false);
    window.removeEventListener("wheel", preventScroll);
    window.removeEventListener("touchmove", preventScroll);
    window.removeEventListener("keydown", preventScrollKeys);
}



gsap.registerPlugin(ScrollTrigger);

// 인트로
function homeIntro() {
    if (!isHomeTop()) {
        // 다른 구간에서 새로고침된 경우: 잠금 없이 즉시 완료 상태로 두거나 생략
        gsap.set("#home .dark", { opacity: 0 });
        gsap.set("#home", { "--light": 1 });
        gsap.set([".sec01_tit", ".sec01_txt"], { y: 0, opacity: 1 });
        return;
    }

    lockScreenAndInput();

    const tl1 = gsap.timeline({
        delay: 0.5,
        onComplete: unlockScreenAndInput,
        onInterrupt: unlockScreenAndInput
    });
    
    tl1.to("#home .dark", {
        opacity: 0,
        duration: 0.7,
        ease: "power2.out"
    }, 0)
    // 조명 깜빡임
    .to("#home", {
        "--light": 0.3,
        duration: 0.08,
        ease: "none"
    }, 0)
    .to("#home", {
        "--light": 0.05,
        duration: 0.08,
        ease: "none"
    })
    .to("#home", {
        "--light": 0.6,
        duration: 0.1,
        ease: "none"
    })
    .to("#home", {
        "--light": 0.15,
        duration: 0.08,
        ease: "none"
    })
    .to("#home", {
        "--light": 1.3,
        duration: 0.12,
        ease: "power4.out"
    })
    .to("#home", {
        "--light": 1,
        duration: 0.5,
        ease: "power2.out"
    })
    .fromTo(
        ".sec01_tit",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.5, ease: "power3.out" },
        "-=0.35"
    )
    .fromTo(
        ".sec01_txt",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.7, ease: "power3.out" },
        "-=0.4"
    );
}
window.addEventListener("load", homeIntro);


// #skills Icon 등장 효과
gsap.fromTo(".skills_wrap .skill_list > *", 
    { opacity: 0, x: 200 }, 
    { 
        opacity: 1, 
        x: 0, 
        duration: 0.5,
        ease: "back.out(1.7)", // 살짝 넘겼다가 튕기듯 복귀
        stagger: 0.3,
        scrollTrigger:{
            trigger: ".skills_wrap",
            toggleActions: "play none none reverse"
        }
    }
);

/* 자석 모션 (#skills 아이콘 적용) */
const skillItems = document.querySelectorAll('#skills .skill_list li');
const strength = 0.5;

// 화면 크기가 578 이하 시: skill icon들 위치 초기화
function resetSkill() {
    if (window.innerWidth <= 578) {
        gsap.set(skillItems, { x: 0, y: 0, clearProps: "transform" });
    }
}

skillItems.forEach((item) => {
    item.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 578) return;

        const rect = item.getBoundingClientRect();
        const mapX = gsap.utils.mapRange(rect.left, rect.right, -rect.width / 2, rect.width / 2, e.clientX);
        const mapY = gsap.utils.mapRange(rect.top, rect.bottom, -rect.height / 2, rect.height / 2, e.clientY);

        gsap.to(item, {
            x: mapX * strength,
            y: mapY * strength,
            duration: 0.4,
            ease: 'power2.out',
            overwrite: true
        });
    });

    item.addEventListener('mouseleave', () => {
        if (window.innerWidth <= MOBILE_BREAKPOINT) return;

        gsap.to(item, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.4)',
            overwrite: true
        });
    });
});

window.addEventListener('resize', resetSkill);
resetSkill();



// 티켓 검수?하는 뜯?는 애니메이션
function setTicketState(wrap, open) {
    if (!wrap) return;

    const left = wrap.querySelector(".prod_left");
    const right = wrap.querySelector(".prod_right");
    const popUp = wrap.querySelector(".prod_popUp");

    gsap.to(left, {
        x: open ? -90 : 0,
        rotation: open ? -3 : 0,
        transformOrigin: "right center",
        duration: 0.55,
        ease: "power2.out",
        overwrite: "auto"
    });

    gsap.to(right, {
        x: open ? 90 : 0,
        rotation: open ? 3 : 0,
        transformOrigin: "left center",
        duration: 0.55,
        ease: "power2.out",
        overwrite: "auto"
    });

    if (popUp) {
        if (open) {
            popUp.classList.add("on");
            gsap.fromTo(
                popUp,
                { autoAlpha: 0, scale: 0.96 },
                {
                    autoAlpha: 1,
                    scale: 1,
                    duration: 0.4,
                    delay: 0.15,
                    ease: "power2.out",
                    overwrite: "auto"
                }
            );
        } else {
            gsap.to(popUp, {
                autoAlpha: 0,
                scale: 0.96,
                duration: 0.25,
                ease: "power2.in",
                overwrite: "auto",
                onComplete: () => {
                    popUp.classList.remove("on");
                }
            });
        }
    }

    wrap.dataset.opened = String(open);
}

// .prod_wrap 올라오는 애니메이션
const productionEl = document.querySelector("#production");
const prodWraps = gsap.utils.toArray("#production .prod_wrap");

const prodAnimations = prodWraps.map((wrap) =>
    gsap.fromTo(
        wrap,
        {
            y: 100,
            opacity: 0
        },
        {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            paused: true
        }
    )
);

function revealProdWraps() {
    prodWraps.forEach((wrap, idx) => {
        const anim = prodAnimations[idx];
        const rect = wrap.getBoundingClientRect();

        if (rect.top < window.innerHeight * 0.85) {
            anim.play();
        }

        ScrollTrigger.create({
            trigger: wrap,
            start: "top 85%",
            end: "top 50%",
            onEnter: () => anim.play(),
            onEnterBack: () => anim.play(),
            onLeaveBack: () => anim.reverse()
        });
    });
}

// 현재 스크롤 위치에서 #production 상단을 화면 맨 위에 맞추고 콜백 실행
function alignToProductionTop(onAligned) {
    if (!productionEl) {
        onAligned();
        return;
    }

    const targetY = window.scrollY + productionEl.getBoundingClientRect().top;

    // 이미 거의 맞춰져 있다면 바로 진행
    if (Math.abs(window.scrollY - targetY) <= 4) {
        window.scrollTo(0, targetY);
        onAligned();
        return;
    }

    // GSAP으로 부드럽게 이동
    const scrollProxy = { y: window.scrollY };

    gsap.to(scrollProxy, {
        y: targetY,
        duration: 0.45,
        ease: "power2.out",
        onUpdate: () => {
            window.scrollTo(0, scrollProxy.y);
        },
        onComplete: () => {
            window.scrollTo(0, targetY);
            onAligned();
        },
        onInterrupt: () => {
            onAligned();
        }
    });
}


// #production 암전 효과
function initProductionBlackout(onBlackoutDone) {
    let isTriggered = false;

    const blackoutTl = gsap.timeline({
        paused: true,
        onComplete: () => {
            unlockScreenAndInput();
            if (typeof onBlackoutDone === "function") {
                onBlackoutDone();
            }
        },
        onInterrupt: () => {
            unlockScreenAndInput();
        }
    });

    blackoutTl
        .to(".section-blackout", {
            opacity: 1,
            duration: 0.8,
            ease: "power2.in"
        })
        .to(".section-blackout", {
            opacity: 0,
            duration: 1.2,
            delay: 0.4,
            ease: "power2.out"
        });

    ScrollTrigger.create({
        trigger: "#production",
        start: "top 60%", // 이 지점에 들어오면 정렬 후 암전 시작
        once: true,
        onEnter: () => {
            if (isTriggered) return;
            isTriggered = true;

            lockScreenAndInput();
            alignToProductionTop(() => {
                blackoutTl.play(0);
            });
        }
    });
}
initProductionBlackout(revealProdWraps);


// #contact 스탭롤
gsap.fromTo(
    "#contact .contact_wrap > *",
    {
        y: 120,
        opacity: 0
    },
    {
        y: 0,
        opacity: 1,
        ease: "power2.out",
        stagger: 0.3,
        scrollTrigger: {
            trigger: "#contact",
            start: "top top",
            end: "+=1200",
            scrub: 1,
            pin: true
        }
    }
);