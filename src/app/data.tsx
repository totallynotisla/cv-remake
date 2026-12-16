import {
  SiJavascript,
  SiJavascriptHex,
  SiTypescript,
  SiTypescriptHex,
  // SiPhpHex,
  // SiPhp,
  SiNodedotjs,
  SiNodedotjsHex,
  SiVuedotjs,
  SiVuedotjsHex,
  SiLaravel,
  SiLaravelHex,
  SiBootstrap,
  SiBootstrapHex,
  // SiMysql,
  // SiMysqlHex,
  SiPython,
  SiPythonHex,
  SiRenpy,
  SiRenpyHex,
  SiNextdotjs,
  SiNextdotjsHex,
  SiChromewebstore,
  SiChromewebstoreHex,
  SiWebpack,
  SiWebpackHex,
  SiExpress,
  SiExpressHex,
  SiHtml5,
  SiHtml5Hex,
  SiCss3,
  SiCss3Hex,
  SiTailwindcss,
  SiTailwindcssHex,
  SiFfmpeg,
  SiFfmpegHex,
  SiAstro,
  SiReact,
  SiReactHex,
  SiDocker,
  SiDockerHex,
  SiAstroHex,
  SiGo,
  SiPostgresql,
  SiPostgresqlHex,
  SiGoHex,
  SiYoutube,
  SiYoutubeHex,
  SiStrapi,
  SiStrapiHex,
} from "@icons-pack/react-simple-icons";
import React from "react";

export type ProjectType = {
  name: string;
  description: string;
  longDescription: string;
  image: string;
  thumbnail: string;
  gallery: string[];
  status: Status;
  cardStyle: "browser" | "icon" | "image";
  Techstacks: Techstack[];
  href: string;
  detailHref: string;
  featured?: boolean;
  year?: string;
};

export type Status = "archived" | "maintained" | "on-going" | "active";

export type Techstack = {
  name: string;
  icon: JSX.Element;
};

export const Data: ProjectType[] = [
  {
    name: "Website GMTI 2025",
    featured: true,
    description: "Website for GMTI 2025 of STIKOM BALI.",
    longDescription:
      "I coordinated web development for GMTI 2025 at STIKOM Bali. I also built part of the frontend and managed deployment and DevOps.",
    image: "/assets/portfolio/gmti/gmti.jpg",
    thumbnail: "/assets/portfolio/gmti/thumbnail.png",
    gallery: ["/assets/portfolio/gmti/gmti.jpg"],
    status: "archived",
    Techstacks: [
      {
        name: "VueJs",
        icon: <SiVuedotjs title="" className="size-6" color={SiVuedotjsHex} />,
      },
      {
        name: "Laravel",
        icon: <SiLaravel title="" className="size-6" color={SiLaravelHex} />,
      },
      {
        name: "Bootstrap",
        icon: (
          <SiBootstrap title="" className="size-6" color={SiBootstrapHex} />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <SiTypescript title="" className="size-6" color={SiTypescriptHex} />
        ),
      },
    ],
    href: "PRIVATE",
    detailHref: "gmti",
    cardStyle: "browser",
  },
  {
    name: "Website Fasttekno 2025 & 2026",
    featured: true,
    description: "Website for Fasttekno 2025 & 2026",
    longDescription:
      "I built the backend and managed deployments for Fasttekno 2025 and 2026. For the 2026 event, I also lead the web development team.",
    image: "/assets/portfolio/fasttekno26/3.png",
    thumbnail: "/assets/portfolio/fasttekno26/thumbnail.png",
    gallery: [
      "/assets/portfolio/fasttekno26/1.png",
      "/assets/portfolio/fasttekno26/2.png",
      "/assets/portfolio/fasttekno26/3.png",
    ],
    status: "maintained",
    Techstacks: [
      {
        name: "Go",
        icon: <SiGo title="" className="size-6" color={SiGoHex} />,
      },
      {
        name: "PostgreSQL",
        icon: (
          <SiPostgresql title="" className="size-6" color={SiPostgresqlHex} />
        ),
      },
      {
        name: "Tailwind",
        icon: (
          <SiTailwindcss title="" className="size-6" color={SiTailwindcssHex} />
        ),
      },
      {
        name: "React",
        icon: <SiReact title="" className="size-6" color={SiReactHex} />,
      },
      {
        name: "Docker",
        icon: <SiDocker title="" className="size-6" color={SiDockerHex} />,
      },
      {
        name: "Astro",
        icon: <SiAstro title="" className="size-6" color={SiAstroHex} />,
      },
    ],
    href: "PRIVATE",
    detailHref: "fasttekno",
    cardStyle: "browser",
  },
  {
    name: "Azari Villa",
    featured: true,
    description:
      "Azari Villa is a dynamic company profile featuring villa listing, booking, company profile, and management system.",
    longDescription:
      "Visitors can browse villas and book a stay on the Azari Villa website. I built the frontend and managed continuous integration and deployments.",
    image: "/assets/portfolio/azari/1.png",
    thumbnail: "/assets/portfolio/azari/thumbnail.png",
    gallery: [
      "/assets/portfolio/azari/1.png",
      "/assets/portfolio/azari/2.png",
      "/assets/portfolio/azari/3.png",
      "/assets/portfolio/azari/4.png",
    ],
    status: "maintained",
    Techstacks: [
      {
        name: "NextJs",
        icon: (
          <SiNextdotjs title="" className="size-6" color={SiNextdotjsHex} />
        ),
      },
      {
        name: "PostgreSQL",
        icon: (
          <SiPostgresql title="" className="size-6" color={SiPostgresqlHex} />
        ),
      },
      {
        name: "Tailwind",
        icon: (
          <SiTailwindcss title="" className="size-6" color={SiTailwindcssHex} />
        ),
      },
      {
        name: "React",
        icon: <SiReact title="" className="size-6" color={SiReactHex} />,
      },
      {
        name: "Docker",
        icon: <SiDocker title="" className="size-6" color={SiDockerHex} />,
      },
      {
        name: "Strapi",
        icon: <SiStrapi title="" className="size-6" color={SiStrapiHex} />,
      },
    ],
    href: "PRIVATE",
    detailHref: "azari",
    cardStyle: "browser",
  },
  {
    name: "Kali Bali Properties",
    description:
      "Kali Bali Properties is a dynamic company profile featuring villa listing, booking, company profile, and management system.",
    longDescription:
      "I built the frontend for Kali Bali Properties, including villa listings and bookings. I also managed continuous integration and deployments.",
    image: "/assets/portfolio/kalibali/3.png",
    thumbnail: "/assets/portfolio/kalibali/3.png",
    gallery: [
      "/assets/portfolio/kalibali/1.png",
      "/assets/portfolio/kalibali/2.png",
      "/assets/portfolio/kalibali/3.png",
    ],
    status: "maintained",
    Techstacks: [
      {
        name: "NextJs",
        icon: (
          <SiNextdotjs title="" className="size-6" color={SiNextdotjsHex} />
        ),
      },
      {
        name: "PostgreSQL",
        icon: (
          <SiPostgresql title="" className="size-6" color={SiPostgresqlHex} />
        ),
      },
      {
        name: "Tailwind",
        icon: (
          <SiTailwindcss title="" className="size-6" color={SiTailwindcssHex} />
        ),
      },
      {
        name: "React",
        icon: <SiReact title="" className="size-6" color={SiReactHex} />,
      },
      {
        name: "Docker",
        icon: <SiDocker title="" className="size-6" color={SiDockerHex} />,
      },
      {
        name: "Strapi",
        icon: <SiStrapi title="" className="size-6" color={SiStrapiHex} />,
      },
    ],
    href: "PRIVATE",
    detailHref: "kalibali",
    cardStyle: "browser",
  },
  {
    name: "Gerawana URL Shortener",
    description:
      "Gerawana URL Shortener is a simple and efficient tool to shorten long URLs, built with NextJS and TailwindCSS.",
    longDescription:
      "Gerawana turns long URLs into short links. You can choose a custom alias for each link and track how often people click it.",
    image: "/assets/portfolio/gerawana/gerawana-url.png",
    thumbnail: "/assets/portfolio/gerawana/gerawana-url.png",
    gallery: ["/assets/portfolio/gerawana/gerawana-url.png"],
    status: "maintained",
    Techstacks: [
      {
        name: "NextJS",
        icon: (
          <SiNextdotjs title="" className="size-6" color={SiNextdotjsHex} />
        ),
      },
      {
        name: "TailwindCSS",
        icon: (
          <SiTailwindcss title="" className="size-6" color={SiTailwindcssHex} />
        ),
      },
      {
        name: "CSS",
        icon: <SiCss3 title="" className="size-6" color={SiCss3Hex} />,
      },
      {
        name: "NodeJS",
        icon: (
          <SiNodedotjs title="" className="size-6" color={SiNodedotjsHex} />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <SiTypescript title="" className="size-6" color={SiTypescriptHex} />
        ),
      },
    ],
    href: "https://github.com/totallynotisla/gerawana-urlshort",
    detailHref: "gerawana",
    cardStyle: "browser",
  },

  {
    name: "SpriteWeb Fix",
    description:
      "A local site to fix visual novel sprites, built with nodejs and express.",
    longDescription:
      "SpriteWeb Fix runs locally. Artists and developers can adjust the size and position of visual novel sprites to keep characters aligned across scenes.",
    image: "/assets/portfolio/sprite/sprite.png",
    thumbnail: "/assets/portfolio/sprite/sprite.png",
    gallery: ["/assets/portfolio/sprite/sprite.png"],
    status: "archived",
    Techstacks: [
      {
        name: "NodeJS",
        icon: (
          <SiNodedotjs title="" className="size-6" color={SiNodedotjsHex} />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <SiTypescript title="" className="size-6" color={SiTypescriptHex} />
        ),
      },
      {
        name: "JavaScript",
        icon: (
          <SiJavascript title="" className="size-6" color={SiJavascriptHex} />
        ),
      },
      {
        name: "CSS",
        icon: <SiCss3 title="" className="size-6" color={SiCss3Hex} />,
      },
      {
        name: "HTML",
        icon: <SiHtml5 title="" className="size-6" color={SiHtml5Hex} />,
      },
      {
        name: "Express",
        icon: <SiExpress title="" className="size-6" color={SiExpressHex} />,
      },
      {
        name: "FFmpeg",
        icon: <SiFfmpeg title="" className="size-6" color={SiFfmpegHex} />,
      },
    ],
    href: "https://github.com/totallynotisla/spriteweb",
    detailHref: "spriteweb",
    cardStyle: "browser",
  },
  {
    name: "Youtube Block Bypass",
    description:
      "A chrome extension to bypass youtube block, built with javascript and webpack",
    longDescription:
      "A Chrome extension that plays YouTube videos in an embedded player. Viewers can switch the extension on or off.",
    image: "/assets/portfolio/ytblock/image.png",
    thumbnail: "/assets/portfolio/ytblock/image.png",
    gallery: ["/assets/portfolio/ytblock/image.png"],
    status: "archived",
    Techstacks: [
      {
        name: "YouTube",
        icon: <SiYoutube title="" className="size-6" color={SiYoutubeHex} />,
      },
      {
        name: "Chrome Web Store",
        icon: (
          <SiChromewebstore
            title=""
            className="size-6"
            color={SiChromewebstoreHex}
          />
        ),
      },
      {
        name: "TypeScript",
        icon: (
          <SiTypescript title="" className="size-6" color={SiTypescriptHex} />
        ),
      },
      {
        name: "Webpack",
        icon: <SiWebpack title="" className="size-6" color={SiWebpackHex} />,
      },
    ],
    href: "https://github.com/totallynotisla/youtube-block-bypass-extension",
    detailHref: "ytblock",
    cardStyle: "icon",
  },

  {
    name: "Oregairu Zoku PC Port",
    description: "Oregairu visual novel port to PC, built with Ren'Py",
    longDescription:
      "I ported the Oregairu Zoku visual novel to PC using Ren’Py.",
    image: "/assets/portfolio/zoku/image.png",
    thumbnail: "/assets/portfolio/zoku/image.png",
    gallery: ["/assets/portfolio/zoku/image.png"],
    status: "maintained",
    Techstacks: [
      {
        name: "Ren'Py",
        icon: <SiRenpy title="" className="size-6" color={SiRenpyHex} />,
      },
      {
        name: "Python",
        icon: <SiPython title="" className="size-6" color={SiPythonHex} />,
      },
    ],
    href: "PRIVATE",
    detailHref: "zoku",
    cardStyle: "image",
  },

  {
    name: "Oregairu Kan PC Port",
    description: "Oregairu visual novel port to PC, built with Ren'Py",
    longDescription:
      "I’m porting the Oregairu Kan visual novel to PC using Ren’Py.",
    image: "/assets/portfolio/kan/image.jpg",
    thumbnail: "/assets/portfolio/kan/image.jpg",
    gallery: ["/assets/portfolio/kan/image.jpg"],
    status: "on-going",
    Techstacks: [
      {
        name: "Ren'Py",
        icon: <SiRenpy title="" className="size-6" color={SiRenpyHex} />,
      },
      {
        name: "Python",
        icon: <SiPython title="" className="size-6" color={SiPythonHex} />,
      },
    ],
    href: "PRIVATE",
    detailHref: "kan",
    cardStyle: "image",
  },

  // {
  //     name: "Doujin PDF Downloader",
  //     description: "A chrome extension to download pdf from doujin on the site",
  //     longDescription:
  //         "Doujin PDF Downloader is a Chrome extension that allows users to download PDFs from doujin websites. Built with TypeScript and Webpack, this extension provides a seamless and efficient way to save doujin content for offline reading. The extension integrates directly with the Chrome browser, offering a user-friendly interface for selecting and downloading PDFs. It supports various doujin websites and ensures that the downloaded files maintain their original quality. The Doujin PDF Downloader is designed to be lightweight and easy to use, making it a valuable tool for doujin enthusiasts.",
  //     image: "/assets/portfolio/djd/image.png",
  //     thumbnail: "/assets/portfolio/djd/image.png",
  //     gallery: ["/assets/portfolio/djd/image.png"],
  //     status: "maintained",
  //     Techstacks: [
  //         {
  //             name: "Chrome Web Store",
  //             icon: <SiChromewebstore title="" className="size-6" color={SiChromewebstoreHex} />,
  //         },
  //         {
  //             name: "TypeScript",
  //             icon: <SiTypescript title="" className="size-6" color={SiTypescriptHex} />,
  //         },
  //         {
  //             name: "Webpack",
  //             icon: <SiWebpack title="" className="size-6" color={SiWebpackHex} />,
  //         },
  //     ],
  //     href: "https://github.com/totallynotisla/nhentai-downloader",
  //     detailHref: "doujinpdf",
  // },
];
