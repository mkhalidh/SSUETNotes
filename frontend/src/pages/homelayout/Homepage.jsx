import React, { useEffect, useRef, useState } from "react";
import Loader from "../../components/layout/homepage/Loader"
import Reel from "../../components/homepage/Reel"
import VideoOverlay from "../../components/homepage/VideoOverlay";
import Slider from "../../components/homepage/Slider"
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaArrowTurnDown } from "react-icons/fa6";
import { IoReturnDownForwardSharp } from "react-icons/io5";
import gsap from "gsap";
const Homepage = () => {
  const heroRef = useRef(null);

  const parentRef = useRef();
  const paragraphRef = useRef();
  const videoRef = useRef();
  const [reelPlay, setReelPlay] = useState(false);

  

  gsap.registerPlugin(ScrollTrigger);
 useEffect(() => {
  gsap.registerPlugin(ScrollTrigger);

  let ctx = gsap.context(() => {
    
    // Set initial state instantly before animating
    gsap.set(".hero-span", { yPercent: 110 });

    // Animate in
    gsap.to(".hero-span", {
      yPercent: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.06
    });

    // About section lines
    gsap.from(".lines", {
      y: "100%",
      opacity: 0,
      duration: 0.4,
      scrollTrigger: {
        trigger: ".about",
        start: "top 80%",
        toggleActions: "play reverse play reverse",
      },
    });

    // Models section
    gsap.from(".models-h1", {
      y: "100%",
      opacity: 0,
      duration: 0.4,
      scrollTrigger: {
        trigger: ".models",
        start: "top 80%",
        toggleActions: "play reverse play reverse",
      },
    });

    // Philosophy lines
    gsap.from(".philosophy-lines", {
      y: "100%",
      opacity: 0,
      duration: 0.4,
      scrollTrigger: {
        trigger: ".philosophy",
        start: "top 80%",
        toggleActions: "play reverse play reverse",
      },
    });

    // Seats progress circle
    gsap.to(".seats-progress .cir2", {
      duration: 2.5,
      strokeDashoffset: 102.15,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: ".seats-progress",
        start: "top 60%",
        toggleActions: "play none none reverse",
      },
    });

    gsap.fromTo(
      ".dot-cir svg",
      { rotate: 0 },
      {
        duration: 2.5,
        rotate: 240,
        ease: "power2.inOut",
        transformOrigin: "center",
        scrollTrigger: {
          trigger: ".seats-progress",
          start: "top 60%",
          toggleActions: "play none none reverse",
        },
      }
    );

    gsap.from(".left-seats h1,.left-seats h4", {
      opacity: 0,
      duration: 2.5,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: ".seats-progress",
        start: "top 60%",
        toggleActions: "play none none reverse",
      },
    });

    // Strategy lines
    gsap.from(".strategy-lines", {
      y: "100%",
      opacity: 0,
      duration: 0.4,
      scrollTrigger: {
        trigger: ".strategy",
        start: "top 80%",
        toggleActions: "play reverse play reverse",
      },
    });
  });
  

  return () => ctx.revert();
}, []);


  ///cursor animation
  useEffect(() => {
    const parent = parentRef.current;
    const handleCrsr = (e) => {
      
      const parentRect = parent.getBoundingClientRect();
      const cursorSize = 64;

      const maxX = parentRect.width - cursorSize;
      const maxY = parentRect.height - cursorSize;

      const Xpos = Math.min(
        Math.max(e.clientX - parentRect.left, cursorSize),
        maxX
      );
      const Ypost = Math.min(
        Math.max(e.clientY - parentRect.top, cursorSize),
        maxY
      );

      gsap.to("#crsr", {
        x: Xpos,
        y: Ypost,
        ease: "power3.out",
        duration: 1,
      });
    };

    parent.addEventListener("mouseenter", ()=>{
      parent.addEventListener("mousemove", handleCrsr)
    });
    return () => {
      parent.removeEventListener("mouseleave", ()=>{
        gsap.to("#crsr", {
          x: 0,
          y: 0,
          ease: "power3.out",
          duration: 1,
        });
      });
    };
  });




  return (
    <div className="home">
      <Loader/>
      <Reel playReel={reelPlay} setReelPlay={setReelPlay} />
      <div className="w-full h-screen bg-red-300/20 relative">
        <video
          autoPlay
          muted
          loop
          src="https://res.cloudinary.com/dfr4tnecd/video/upload/v1755212260/videoplayback_nerfzd.mp4"
          className="h-screen w-full absolute object-cover object-center top-0 left-0 z-[9]"
        ></video>
        <div
          ref={parentRef}
          className="relative top-0 left-0  z-[15]  h-screen w-full flex items-center lg:items-end justify-center"
        >
          <div
            id="crsr"
            onClick={() => setReelPlay(true)}
            className=" absolute top-0 left-0  -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-orange  invisible lg:visible z-[1999999999]  flexCenter select-none"
          >
            Play reel
          </div>

        <div className="flex-none ">
          <h1 ref={heroRef} className="   overflow-hidden    h-[29vw] lg:h-[29vw] ">
            {"SSUET".split("").map((letter, idx) => (
              <span
                className="hero-span inline-block mt-[10vw] lg:mt-[10vw] text-[14vw] lg:text-[16vw] font-medium font-Rejoice text-white leading-[27vw]"
                key={idx}
              >
                {letter}
              </span>
            ))}
          </h1>
           <h1 ref={heroRef} className="   overflow-hidden    h-[29vw] lg:h-[26vw] ">
            {"Notes".split("").map((letter, idx) => (
              <span
                className="hero-span inline-block text-[25vw] lg:text-[27vw] font-medium font-Rejoice text-white leading-[27vw]"
                key={idx}
              >
                {letter}
              </span>
            ))}
          </h1>
          </div>
          
        </div>
      </div>

      <div className="about w-full lg:h-screen px-3 lg:px-9 pt-4 my-10 ">
        <div className="justifyBetween border-b-[1px] my-6 border-black overflow-hidden py-2 lg:py-5">
          <h4 className=" lines text-sm lg:text-2xl flexCenter text-[#0e0e0e]">
            Tomorrow's Brands, Today.
            <sup className="text-xs lg:text-sm font-extralight align-top">
              Tm
            </sup>
          </h4>
          <h4 className="lines text-sm lg:text-2xl font-thin text-[#0e0e0e]">
            Paris/San Deigo
          </h4>
        </div>

        <div className=" py-4  flex flex-wrap">
          {`SSUETNotes is your ultimate learning companion. It is a student-focused platform that turns complex courses into clear and accessible knowledge. You can get semester-wise videos and notes, perfectly organized for your subjects, so you can study smarter, not harder. It is your education, your way. SSUETNotes is your ultimate learning companion. It is a student-focused platform that turns complex courses into clear and accessible knowledge. You can get semester-wise videos and notes, perfectly organized for your subjects, so you can study smarter, not harder. It is your education, your way. SSUETNotes is your ultimate learning companion. It is a student-focused platform that turns complex courses into clear and accessible knowledge. You can get semester-wise videos and notes, perfectly organized for your subjects, so you can study smarter, not harder. It is your education, your way. SSUETNotes is your ultimate learning companion. It is a student-focused platform that turns complex courses into clear and accessible knowledge. You can get semester-wise videos and notes, perfectly organized for your subjects, so you can study smarter, not harder. It is your education, your way.`
            .split(" ")
            .map((word, idx) => (
              <p key={idx} className="para1  mb-1 mr-3  overflow-hidden">
                <span className="lines inline-block   text-2xl lg:text-3xl   ">
                  {word}
                </span>
              </p>
            ))}

          <div className="   mb-2  lg:h-16 overflow-hidden"></div>
        </div>
      </div>

      <div className="models w-full min-h-screen px-3 lg:px-9 pt-4 ">
        <p className="w-full flexCenter gap-2  lg:text-lg">
          Study & Success{" "}
          <span className="rounded-full bg-black text-white px-3 py-1  text-xs lg:text-sm">
            Models
          </span>{" "}
          <FaArrowTurnDown className="text-sm lg:text-base" />{" "}
        </p>

        <div className="mt-5 group">
          <h1 className="overflow-hidden w-full text-center  lg:h-20">
            <span className="models-h1 inline-block text-3xl lg:text-7xl font-medium group-hover:underline decoration-black underline-offset-1 decoration-4">
             Discover our resources 
            </span>
          </h1>
          <h1 className="overflow-hidden w-full text-center lg:h-20">
            <span className="models-h1 inline-block text-3xl lg:text-7xl font-medium group-hover:underline decoration-black underline-offset-1 decoration-4 ">
             And learning pathways
            </span>
          </h1>
        </div>

        <div className="mt-28   overflow-hidden">
          <div className="justifyBetween border-b-2 border-black py-2 lg:py-5">
            <h5 className="text-sm lg:text-2xl">
              Transforming visions into brands.
            </h5>
            <h5 className=" underline-hover-effect-black text-black  flex items-center gap-2 text-sm lg:text-2xl">
              {" "}
              <IoReturnDownForwardSharp /> See the work
            </h5>
          </div>

          <div className="w-full h-[50vh] lg:h-auto  flex justify-between  overflow-x-scroll   mt-12 lg:mt-40">
            <VideoOverlay
              videoSrc="https://res.cloudinary.com/dfr4tnecd/video/upload/v1755209590/hussainshabbirofficial_tiktok_cjtzt3.mp4"
              imageSrc="/assets/imgs/truck.jpg"
              logoSrc="/assets/imgs/rivian.avif"
            />
            <VideoOverlay
              videoSrc="https://res.cloudinary.com/dfr4tnecd/video/upload/v1755210616/hey___ibrahim_tiktok_gqij8g.mp4"
              imageSrc="/assets/imgs/oura.jpg"
              logoSrc="/assets/imgs/oura-svg.svg"
            />
            <VideoOverlay
              videoSrc="https://res.cloudinary.com/dfr4tnecd/video/upload/v1755213162/fatima_here18_tiktok_uwo7sf.mp4"
              imageSrc="/assets/imgs/moxon.jpg"
              logoSrc="/assets/imgs/moxon-svg.svg"
            />
          </div>
        </div>
      </div>
      <div className="philosophy w-full min-h-screen px-3 lg:px-9 pt-4  my-10 ">
        <div className="justifyBetween  mt-6 overflow-hidden">
          <h4 className=" philosophy-lines text-lg lg:text-3xl flexCenter text-[#0e0e0e]">
            We operate on a simple philosophy:
          </h4>
        </div>
        <div className="justifyBetween border-b-[1px] pb-4 mb-6 border-black overflow-hidden">
          <h4 className=" philosophy-lines  text-lg lg:text-3xl flexCenter text-[#0e0e0e]">
            Quality over quantity.
          </h4>
        </div>

        <div className=" py-4  flex flex-wrap">
          {` We support students throughout the year, allowing us to dedicate our full attention to delivering high-quality notes and semester videos curated by our passionate team. We specialize in empowering learners who are transforming the future of education.`
            .split(" ")
            .map((word, idx) => (
              <p className="    mb-1 mr-3  overflow-hidden">
                <span
                  key={idx}
                  className="philosophy-lines inline-block   text-2xl lg:text-6xl   "
                >
                  {word}
                </span>
              </p>
            ))}
        </div>

        <div className="seats w-full h-[100vh] my-10 relative">
          <video
            autoPlay
            loop
            muted
            src="https://raw.githubusercontent.com/peyush-nuwal/rejoice/main/public/RJ-BALL-BLUE-ORANGE-scaled.webm"
            type="video/webm"
            className="w-full h-full object-contain"
          ></video>

          <div className="absolute  top-0 left-0 w-full h-full flexCenter  ">
            <div className="seats-progress w-9/12 lg:w-1/3 ">
              <svg className="" viewBox="0 0 100 100" transform="rotate(-90)">
                <circle
                  cx="50"
                  cy="50"
                  r="49"
                  stroke="#D4D4D4"
                  strokeWidth="0.25"
                  fill="none"
                  className="o:0.3 $$2$$ $$3$$ $$4$$ (.in-view):tween:all,2.8s,easeOutSlow"
                  strokeDasharray="308"
                  strokeDashoffset="0"
                ></circle>

                <circle
                  cx="50"
                  cy="50"
                  r="49"
                  stroke="#fff"
                  strokeWidth="0.25"
                  fill="none"
                  className="cir2"
                  strokeDasharray="308"
                  strokeDashoffset="307.88"
                ></circle>
              </svg>
            </div>
            <div className="absolute dot-cir w-9/12 lg:w-1/3  ">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="1" r="1" fill="#fff"></circle>
              </svg>
            </div>
            <div className="absolute left-seats">
              <h1 className="text-2xl lg:text-5xl font-medium text-white ">
               Unlimited access
              </h1>
              <h4 className="text-base lg:text-xl font-medium text-center text-white">
                 available 24/7
              </h4>
            </div>
          </div>
        </div>
      </div>
      <div className="strategy w-full min-h-screen px-3 lg:px-9 pt-4 my-10 ">
        <div className="justifyBetween  mt-6 overflow-hidden">
          <h4 className=" strategy-lines text-xl lg:text-3xl flexCenter text-[#0e0e0e]">
            Notes & understanding.
          </h4>
        </div>
        <div className="justifyBetween border-b-[1px] pb-4 mb-6 border-black overflow-hidden">
          <h4 className=" strategy-lines text-xl lg:text-3xl flexCenter text-[#0e0e0e]">
            You need both.
          </h4>
        </div>

     <div className="py-4 flex flex-wrap pb-10">
  {`Feedback matters, yet it’s the action taken from it that truly drives improvement. We don’t believe in “one note suits all.” We adapt our notes and semester videos based on student input, creating a learning experience that truly meets their needs and helps them excel.`
    .split(" ")
    .map((word, idx) => {
      const isBold =
            word.includes("one") ||  word.includes("note") || word.includes("suits") || word.includes("all.");
      return (
        <p key={idx} className="mb-1 mr-3 overflow-hidden">
          <span className="strategy-lines inline-block text-2xl lg:text-6xl">
            {isBold ? <strong>{word}</strong> : word}
          </span>
        </p>
      );
    })}
</div>

        <h1 className="mt-[3vw] font-Rejoice text-3xl lg:text-[7vw] border-[1px] border-b-black border-transparent justifyBetween ">
          Get in touch.{" "}
          <span className="font-Rejoice  text-xl lg: self-end flex  items-center py-2 lg:py-5">
            <IoReturnDownForwardSharp /> contact
          </span>
        </h1>
        <Slider />
      </div>
    </div>
  );
};

export default Homepage;