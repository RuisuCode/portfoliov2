import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { list_table_content } from "./shared/constants/content_table_list";
import { supabase } from "../utils/supabase";
import { ArrowUpRight, BookOpenText, BookText, Moon, Sun } from "lucide-react";
import { ProjectCarousel } from "./components/ProjectCarousel";
import { ProjectCarouselMobile } from "./components/ProjectCarouselMobile";
import ContactForm from "./components/ContactForm";
import profile from "../public/assets/foto_perfil_2.jpg";
import type { CategoryType, Technology, TechnologyLevel } from "./types/project";

import { useModalStore } from "./store/useModalStore";
import { useTranslation, Trans } from 'react-i18next'
import i18next from 'i18next'

const contactEmail = "theboss7lol@gmail.com";

const categoryLabelKeys: Record<CategoryType, string> = {
  cloud: "cloud",
  database: "database",
  frontend: "frontend",
  languages: "languages",
  frameworks: "frameworks",
  stack: "businessSuites",
  "devops/ci-cd": "devopsCicd",
};

const categoryDescriptionKeys: Record<CategoryType, string> = {
  languages: "baseDeTodoStackLenguajesClarosY",
  frameworks: "marcosYLibreriasQueAceleranLa",
  cloud: "serviciosEnLaNubeDisenadosParaDesplegar",
  "devops/ci-cd": "pipelinesAutomatizacionYDespliegue",
  database: "modeladoYAlmacenamientoDeDatosOrganizado",
  frontend: "experienciaDeUsuarioRefinadaCon",
  stack: "suiteEmpresarialDescripcion",
};

const levelLabelKeys: Record<TechnologyLevel, string> = {
  low: "bajo",
  mid: "medio",
  high: "avanzado",
  very_high: "experto",
};

const levelBarStyles: Record<
  TechnologyLevel,
  { scale: number; color: string }
> = {
  low: { scale: 0.28, color: "bg-[#8b5cf6]" },
  mid: { scale: 0.55, color: "bg-[#c084fc]" },
  high: { scale: 0.78, color: "bg-[#d8b4fe]" },
  very_high: { scale: 1, color: "bg-[#e9d5ff]" },
};

const categoryOrder: CategoryType[] = [
  "languages",
  "frameworks",
  "cloud",
  "devops/ci-cd",
  "database",
  "frontend",
  "stack",
];

const formatExperience = (startDate: string) => {
  const start = new Date(startDate);
  const diff = Date.now() - start.getTime();
  const months = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 30)));

  if (months < 12) {
    return i18next.t('countMeses', { defaultValue_one: '{{count}} mes', defaultValue_other: '{{count}} meses', count: months });
  }

  const years = Math.floor(months / 12);
  const remainder = months % 12;
  return remainder === 0
    ? i18next.t('countAnos', { defaultValue_one: '{{count}} año', defaultValue_other: '{{count}} años', count: years })
    : i18next.t('countAnosRemainderMesVal', { defaultValue_one: '{{count}} año {{remainder}} mes{{val}}', defaultValue_other: '{{count}} años {{remainder}} mes{{val}}', count: years, remainder, val: remainder === 1 ? "" : i18next.t('es', 'es') });
};

async function fetchTechnologies() {
  const { data, error } = await supabase
    .from("technologies")
    // i18next-instrument-ignore-next-line
    .select("id, name, icon_url, level, experience_start_date, category")
    .order("experience_start_date", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Technology[];
}

const useActiveSection = (sectionIds: string[]) => {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? "");
  const lastActiveRef = useRef(activeId);
  const stateRef = useRef<
    Record<
      string,
      { ratio: number; isIntersecting: boolean; top: number; height: number }
    >
  >({});

  useEffect(() => {
    lastActiveRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    // Reset internal cache when ids change
    stateRef.current = {};
    sectionIds.forEach((id) => {
      stateRef.current[id] = {
        ratio: 0,
        isIntersecting: false,
        top: Number.POSITIVE_INFINITY,
        height: 0,
      };
    });
  }, [sectionIds.join("|")]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).id;
          if (!id) continue;
          stateRef.current[id] = {
            ratio: entry.intersectionRatio,
            isIntersecting: entry.isIntersecting,
            top: entry.boundingClientRect.top,
            height: entry.boundingClientRect.height,
          };
        }

        const viewportCenterY = window.innerHeight / 2;
        const candidates = Object.entries(stateRef.current)
          .filter(([, v]) => v.isIntersecting)
          .map(([id, v]) => {
            const centerY = v.top + v.height / 2;
            const distToCenter = Math.abs(centerY - viewportCenterY);
            return { id, ...v, distToCenter };
          });

        if (candidates.length === 0) return;

        candidates.sort((a, b) => {
          // Primary: more visible
          if (b.ratio !== a.ratio) return b.ratio - a.ratio;
          // Secondary: closer to center of viewport
          if (a.distToCenter !== b.distToCenter)
            return a.distToCenter - b.distToCenter;
          // Tertiary: stable order by DOM-ish top
          return a.top - b.top;
        });

        const bestId = candidates[0]!.id;
        if (bestId && bestId !== lastActiveRef.current) setActiveId(bestId);
      },
      {
        // Prioriza el "centro" del viewport para dar más precisión al volver hacia arriba.
        rootMargin: "-40% 0px -55% 0px",
        threshold: [0, 0.05, 0.1, 0.2, 0.35, 0.5],
      },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionIds.join("|")]);

  return activeId;
};

function MobileScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <div className="relative h-[2px] bg-white/10">
      <motion.div
        className="absolute left-0 top-0 h-full w-full origin-left bg-[#e0c4ff]"
        style={{ scaleX: scrollYProgress }}
      />
    </div>
  );
}

export default function Portfolio() {
  const { t } = useTranslation()
  const activeSection = useActiveSection(list_table_content);
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia("(max-width: 767px)").matches,
  );
  const [showActiveToast, setShowActiveToast] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isBioExpanded, setIsBioExpanded] = useState(false);
  const [isEyeCareMode, setIsEyeCareMode] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const backgroundAnimation = useMemo(() => {
    if (prefersReducedMotion) {
      return { x: "-50%", y: "-50%", scale: 1, opacity: 0.38 };
    }

    return isMobile
      ? {
          x: ["-50%", "-50%", "-50%"],
          y: ["-50%", "calc(-50% + 36px)", "-50%"],
          scale: [1, 1.08, 1],
          opacity: [0.28, 0.62, 0.28],
        }
      : {
          x: ["-50%", "-50%", "-50%"],
          y: ["-50%", "calc(-50% + 84px)", "-50%"],
          scale: [1, 1.18, 1],
          opacity: [0.22, 0.68, 0.22],
        };
  }, [isMobile, prefersReducedMotion]);
  const backgroundTransition = useMemo(
    () => ({
      duration: prefersReducedMotion ? 0 : isMobile ? 36 : 32,
      ease: "linear" as const,
      repeat: prefersReducedMotion ? 0 : Infinity,
    }),
    [isMobile, prefersReducedMotion],
  );

  // Theme Colors based on user request
  const primaryColor = isDarkMode ? "#e0c4ff" : "#7C4DFF";
  const secondaryColor = isDarkMode ? "#240046" : "#7C4DFF";
  const tertiaryColor = "#FFAB91"; // Requested tertiary
  const bgColor = isDarkMode ? "#111111" : "#E0E0E0";
  const textColor = isDarkMode ? "#ffffff" : "#0f0f0f";
  const { isModalOpen } = useModalStore();

  const {
    data: technologies = [],
    isLoading: technologiesLoading,
    isError: technologiesError,
    error: technologiesErrorObject,
  } = useQuery({
    queryKey: ["technologies"],
    queryFn: fetchTechnologies,
  });

  const technologiesByCategory = useMemo(() => {
    const grouped: Record<CategoryType, Technology[]> = categoryOrder.reduce(
      (acc, category) => {
        acc[category] = [];
        return acc;
      },
      {} as Record<CategoryType, Technology[]>,
    );

    technologies.forEach((technology) => {
      if (technology.category && categoryOrder.includes(technology.category)) {
        grouped[technology.category].push(technology);
      }
    });

    Object.values(grouped).forEach((items) =>
      items.sort(
        (a, b) =>
          new Date(a.experience_start_date).getTime() -
          new Date(b.experience_start_date).getTime(),
      ),
    );

    return grouped;
  }, [technologies]);

  const activeCategories = categoryOrder.filter(
    (category) => technologiesByCategory[category]?.length > 0,
  );

  useEffect(() => {
    if (isBioExpanded || isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isBioExpanded, isModalOpen]);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const updateMobile = (event: MediaQueryListEvent) =>
      setIsMobile(event.matches);

    mobileQuery.addEventListener("change", updateMobile);
    return () => mobileQuery.removeEventListener("change", updateMobile);
  }, []);

  useEffect(() => {
    const timeoutShow = window.setTimeout(() => setShowActiveToast(true), 0);
    const timeoutHide = window.setTimeout(
      () => setShowActiveToast(false),
      1000,
    );

    return () => {
      window.clearTimeout(timeoutShow);
      window.clearTimeout(timeoutHide);
    };
    // setShowActiveToast(true);
    // const t = window.setTimeout(() => setShowActiveToast(false), 1000);
    // return () => window.clearTimeout(t);
  }, [activeSection]);

  return (
    <div
      style={
        {
          "--primary": primaryColor,
          "--secondary": secondaryColor,
          "--tertiary": tertiaryColor,
          "--bg": bgColor,
          "--text": textColor,
        } as React.CSSProperties
      }
      className={[
        "relative min-h-screen flex flex-col items-center justify-center overflow-hidden font-sans transition-colors duration-500",
        isDarkMode
          ? "selection:bg-[#240046] selection:text-white"
          : "selection:bg-[#448AFF] selection:text-white",
        "bg-[var(--bg)] text-[var(--text)]",
      ].join(" ")}
    >
      {/* Animated Background Gradient */}
      <motion.div
        className="fixed top-1/2 left-1/2 rounded-full pointer-events-none z-0"
        style={{
          width: "min(100vw, 1200px)",
          height: "min(100vw, 1200px)",
          background: `radial-gradient(circle, var(--secondary) 0%, ${isDarkMode ? "rgba(17,17,17,0)" : "rgba(224,224,224,0)"} 60%)`,
          filter: isMobile ? "none" : "blur(32px)",
        }}
        initial={false}
        animate={backgroundAnimation}
        transition={backgroundTransition}
      />

      {/* Eye-care overlay (no layout/position side effects like CSS filter) */}
      <motion.div
        className="fixed inset-0 z-5 pointer-events-none"
        initial={false}
        animate={{ opacity: isEyeCareMode ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div
          className={[
            "absolute inset-0",
            // Warm tint + slight soften, works both in dark/light
            isDarkMode ? "bg-[#ffb703]/10" : "bg-[#ffb703]/12",
          ].join(" ")}
        />
        <div className="absolute inset-0 bg-black/5" />
      </motion.div>

      {/* Top-right actions */}
      <div className="fixed top-4 right-4 z-[60] flex items-center gap-2">
        <button
          type="button"
          aria-label={t('cambiarIdioma', 'Cambiar idioma')}
          onClick={() =>
            void i18next.changeLanguage(
              i18next.resolvedLanguage === "es" ? "en" : "es",
            )
          }
          className={[
            "inline-flex h-10 w-11 items-center justify-center rounded-lg border",
            "text-xs font-semibold backdrop-blur-xl transition-colors duration-300",
            isDarkMode
              ? "border-white/10 bg-[#111111]/40 text-white/80 hover:bg-white/10 hover:text-white"
              : "border-black/10 bg-white/60 text-black/70 hover:bg-black/5 hover:text-black",
          ].join(" ")}
        >
          {i18next.resolvedLanguage === "es" ? "EN" : "ES"}
        </button>
        <motion.button
          type="button"
          aria-label={
            isDarkMode ? t('cambiarAModoDia', 'Cambiar a modo día') : t('cambiarAModoNoche', 'Cambiar a modo noche')
          }
          onClick={() => setIsDarkMode((v) => !v)}
          className={[
            "inline-flex h-10 w-11 items-center justify-center",
            "rounded-lg border backdrop-blur-xl",
            "transition-colors duration-300",
            isDarkMode
              ? "border-white/10 bg-[#111111]/40 text-white/80 hover:bg-white/10 hover:text-white"
              : "border-black/10 bg-white/60 text-black/70 hover:bg-black/5 hover:text-black",
          ].join(" ")}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 700, damping: 40 }}
        >
          <motion.span
            key={isDarkMode ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -20, scale: 0.9 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
          </motion.span>
        </motion.button>

        <motion.button
          type="button"
          aria-label={
            isEyeCareMode
              ? t('desactivarProtectorDeVista', 'Desactivar protector de vista')
              : t('activarProtectorDeVista', 'Activar protector de vista')
          }
          onClick={() => setIsEyeCareMode((v) => !v)}
          className={[
            "inline-flex h-10 w-11 items-center justify-center",
            "rounded-lg border backdrop-blur-xl",
            "transition-colors duration-300",
            isDarkMode
              ? "border-white/10 bg-[#111111]/40 text-white/80 hover:bg-white/10 hover:text-white"
              : "border-black/10 bg-white/60 text-black/70 hover:bg-black/5 hover:text-black",
          ].join(" ")}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 700, damping: 40 }}
        >
          <motion.span
            key={isEyeCareMode ? "eyeoff" : "eye"}
            initial={{ opacity: 0, rotate: -10, scale: 0.92 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {isEyeCareMode ? (
              <BookOpenText size={18} />
            ) : (
              <BookText size={18} />
            )}
          </motion.span>
        </motion.button>
      </div>

      {/* Mobile Progress + Active section toast */}
      {isMobile && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <MobileScrollProgress />

          <motion.div
            className="pointer-events-none flex justify-center pt-3"
            initial={false}
            animate={{
              opacity: showActiveToast ? 1 : 0,
              y: showActiveToast ? 0 : -8,
            }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <div className="backdrop-blur-xl bg-[var(--bg)]/60 border border-[var(--text)]/10 rounded-full px-4 py-2 text-[11px] tracking-[0.22em] uppercase font-bold text-[var(--primary)]">
              {activeSection}
            </div>
          </motion.div>
        </div>
      )}

      {/* Navigation Sidebar */}
      <AnimatePresence>
        {!isBioExpanded && !isModalOpen && (
          <motion.div
            initial={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed right-6 md:right-12 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-6 items-end z-50"
          >
            {list_table_content.map((item) => {
              return (
                <motion.div
                  key={item}
                  onClick={() => {
                    document.getElementById(item)?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }}
                  className="flex items-center gap-4 group cursor-pointer select-none"
                  animate={{ marginRight: item === activeSection ? 24 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                >
                  <span
                    className={`text-[10px] tracking-[0.2em] capitalize ${item === activeSection ? "text-[var(--primary)]" : "text-transparent group-hover:text-[var(--text)]/40 transition-colors duration-300"} font-bold`}
                  >
                    {item}
                  </span>
                  <div
                    className={`w-2 h-2 rounded-full ${item === activeSection ? "bg-[var(--primary)] w-3 h-3 shadow-[0_0_12px_var(--primary)]" : "bg-[var(--text)]/20 group-hover:bg-[var(--text)]/40 transition-colors duration-300 mr-[2px]"}`}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Container */}
      <motion.div
        className="relative z-10 w-full max-w-5xl px-6 pt-28 md:py-20 pb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <div id="biografia" className="w-full relative scroll-mt-32">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              <Trans i18nKey="holaSoyLuisCampos">
                Hola, soy{" "}
                <span className="text-[var(--primary)] ">Luis Campos</span>
              </Trans>
            </h1>
          </div>

          {/* Glassmorphism Card */}
          <AnimatePresence mode="popLayout">
            {!isBioExpanded && (
              <motion.div
                layoutId="bio-card"
                className="group bg-[var(--bg)]/40 backdrop-blur-xl rounded-3xl border border-[var(--text)]/10 p-8 md:p-16 text-center shadow-[0_0_18px_rgba(0,0,0,0.16)] relative overflow-hidden transition-all duration-300"
                whileHover={{ borderColor: "rgba(255,255,255,0.22)" }}
                transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="relative w-full h-full"
                >
                  {/* Subtle inner highlight */}
                  <div className="absolute top-0 left-0 right-0 h-1px bg-linear-to-r from-transparent via-[var(--text)]/10 to-transparent" />

                  <p className="text-xs tracking-[0.3em] text-[var(--text)]/40 uppercase mb-8">
                    {t('cartaDePresentacion', 'Carta de presentación')}
                  </p>

                  <p className="text-lg md:text-2xl text-[var(--text)]/70 leading-relaxed font-light max-w-3xl mx-auto mb-16">
                    <Trans i18nKey="desarrolladorConExperienciaTanto">
                      Desarrollador con experiencia tanto{" "}
                      <strong className="text-[var(--text)] font-medium">
                        académica como laboral
                      </strong>
                      . Un profesional proactivo con facilidad de comunicación en
                      español e inglés técnico, habituado a trabajar en equipos
                      grandes y pequeños, con lógica excelente para adaptarse a
                      nuevos desarrollos, paciente y dedicado.
                    </Trans>
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 relative">
                    <div className="absolute top-0 bottom-0 left-1/2 w-1px bg-[var(--text)]/5 hidden md:block" />
                    <div>
                      <p className="text-xs tracking-[0.2em] text-[var(--text)]/40 uppercase mb-3">
                        {t('ubicacion', 'Ubicación')}
                      </p>
                      <p className="text-[var(--text)]/90 font-medium">
                        {t('venezuelaVeRemoteGmt4', 'Venezuela, VE / Remote GMT-4')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.2em] text-[var(--text)]/40 uppercase mb-3">
                        {t('enfoque', 'Enfoque')}
                      </p>
                      <p className="text-[var(--text)]/90 font-medium">
                        {t('fullStackDeveloperAiCloudEngineer', 'Full Stack Developer & AI Cloud Engineer')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center gap-6">
                    <button
                      onClick={() => setIsBioExpanded(true)}
                      className=" text-[var(--bg)] bg-[var(--primary)] px-8 py-4 rounded-xl text-xs font-bold tracking-widest uppercase hover:opacity-90 hover:scale-105 active:scale-95 transition-all duration-300"
                    >
                      {t('leerBiografia', 'Leer Biografía')}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Indicator: Next Section */}
          <div
            className="mt-20 flex flex-col items-center gap-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
            onClick={() =>
              document
                .getElementById("formacion")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            <div className="h-20 w-[1px] bg-linear-to-b from-[var(--text)]/20 to-transparent" />
            <div className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[var(--primary)]">
              {t('formacion', 'Formación')}
            </div>
          </div>
        </div>

        <div className="h-40" />

        <div id="formacion" className="w-full relative scroll-mt-32 pb-20">
          {/* Indicator: Previous Section */}
          <div
            className="mb-20 flex flex-col items-center gap-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
            onClick={() =>
              document
                .getElementById("biografia")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            <div className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[var(--text)]/40">
              {t('biografia', 'Biografía')}
            </div>
            <div className="h-20 w-[1px] bg-linear-to-t from-white/20 to-transparent" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center mb-20 md:mb-32"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              <Trans
                i18nKey="formacionAcademicaYCursos"
                components={{
                  emphasis: (
                    <span className="relative inline-block">
                      <div className="absolute -bottom-3 left-0 right-0 h-[3px] bg-[var(--primary)]/40 rounded-full" />
                    </span>
                  ),
                }}
              />
            </h2>
          </motion.div>

          <div className="relative max-w-4xl mx-auto mb-32 px-4 md:px-0">
            {/* The Timeline Vertical Line */}
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              style={{ originY: 0 }}
              className="absolute left-[39px] md:left-1/2 top-4 bottom-4 w-px bg-[var(--text)]/10 md:-translate-x-1/2"
            />

            {[
              {
                year: "2013 — 2018",
                title: t('bachillerEnCiencias', 'Bachiller en ciencias'),
                institution: t('uecaDrBraulioPerezMarcioMaturin', 'U.E.C.A Dr Braulio Perez Marcio, Maturín'),
                // detail: "ESPECIALIDAD EN PERIODISMO DIGITAL",
                align: "left",
                primary: true,
              },
              {
                year: "2018 — 2019",
                title: t('ingenieriaEnSistemas', 'Ingeniería en Sistemas'),
                institution: t('institutoUniversitarioPolitecnico', 'Instituto Universitario Politecnico Santiago Mariño'),
                align: "right",
              },
              {
                year: `${t('noviembre', 'Noviembre')} 2021`,
                title: t('diplomaInglesA1A2', 'Diploma Ingles A1 — A2'),
                institution: t('liceoIldefonsoNunezMaresMaturin', 'Liceo Ildefonso Nuñez Mares, Maturín'),
                align: "left",
              },
              {
                year: `${t('febrero', 'Febrero')} 2022`,
                title: t('diplomaInglesB1', 'Diploma Ingles B1'),
                institution: t('liceoIldefonsoNunezMaresMaturin', 'Liceo Ildefonso Nuñez Mares, Maturín'),
                align: "right",
              },
              {
                year: `${t('noviembre', 'Noviembre')} 2022`,
                title: t('diplomaIntroduccionAPhp', 'Diploma Introduccion a PHP'),
                institution: t('infocentroColegioUruguayMaturin', 'Infocentro Colegio Uruguay, Maturín'),
                align: "left",
              },
              {
                year: "2022 — 2025",
                title: t('tecnicoSuperiorUniversitarioEn', 'Tecnico Superior Universitario en Informatica'),
                institution: t('universidadBolivarianaDeVenezuelaMaturin', 'Universidad Bolivariana De Venezuela, Maturín'),
                detail: t('finalizado', 'Finalizado'),
                align: "right",
              },
              {
                year: t('presente', '2025 — Presente'),
                title: t('licenciaturaEnInformatica', 'Licenciatura en Informatica'),
                institution: t('universidadBolivarianaDeVenezuelaMaturin', 'Universidad Bolivariana De Venezuela, Maturín'),
                detail: t('enCurso', 'En curso'),
                align: "left",
              },
            ].map((item, idx) => {
              const isLeft = item.align === "left";
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className={`relative group flex flex-col md:flex-row items-start md:items-center justify-between w-full mb-16 md:mb-0 md:h-48 cursor-default ${isLeft ? "md:flex-row-reverse" : ""}`}
                >
                  {/* Content Box */}
                  <div
                    className={`w-full md:w-[45%] pl-24 md:pl-0 transition-all duration-500 ease-out group-hover:scale-[1.03] ${isLeft ? "md:text-right md:pr-16 md:group-hover:-translate-x-2" : "md:text-left md:pl-16 md:group-hover:translate-x-2"}`}
                  >
                    <p className="text-[10px] tracking-[0.2em] text-[var(--primary)] uppercase mb-3 font-semibold transition-colors duration-300">
                      {item.year}
                    </p>
                    <h3 className="text-xl md:text-2xl font-bold mb-2 leading-snug transition-colors duration-300 group-hover:text-[var(--text)]">
                      {item.title}
                    </h3>
                    <p className="text-[var(--text)]/60 font-light text-sm md:text-base transition-colors duration-300 group-hover:text-[var(--text)]/80">
                      {item.institution}
                    </p>
                    {item.detail && (
                      <p className="text-[9px] tracking-[0.2em] text-[var(--text)]/30 uppercase mt-4 block md:inline-block transition-colors duration-300 group-hover:text-[var(--primary)]/50">
                        {item.detail}
                      </p>
                    )}
                  </div>

                  {/* Center Dot */}
                  <div className="absolute left-[32px] md:left-1/2 top-1 md:top-1/2 md:-translate-y-1/2 w-4 h-8 md:-translate-x-1/2 flex items-center justify-center z-10 bg-transparent">
                    <div
                      className={`w-3 h-3 rounded-full transition-all duration-500 ease-out group-hover:scale-[2.5] group-hover:shadow-[0_0_24px_var(--primary)] group-hover:bg-[var(--primary)] ${
                        item.primary
                          ? "bg-[var(--primary)] shadow-[0_0_16px_var(--primary)]"
                          : "bg-[var(--primary)]/40"
                      }`}
                    />
                  </div>

                  {/* Empty Spacer */}
                  <div className="hidden md:block w-[45%]" />
                </motion.div>
              );
            })}
          </div>

          {/* Cards at the bottom */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto px-4 md:px-0">
            {/* Filosofia Card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-[var(--bg)]/40 backdrop-blur-xl rounded-[2rem] border border-[var(--text)]/5 p-8 md:p-12 relative overflow-hidden group hover:border-[var(--text)]/10 transition-all duration-300 shadow-2xl"
            >
              <p className="text-[10px] tracking-[0.2em] text-[var(--primary)] uppercase mb-4 font-bold">
                {t('filosofia', 'FILOSOFÍA')}
              </p>
              <h4 className="text-2xl md:text-3xl font-bold mb-6">
                {t('aprendizajePerpetuo', 'Aprendizaje Perpetuo')}
              </h4>
              <p className="text-[var(--text)]/60 font-light text-sm md:text-base leading-relaxed max-w-sm">
                {t('cadaCursoYTituloRepresentaUnNodoEnUnaRed', 'Cada curso y título representa un nodo en una red de conocimiento en constante expansión, centrada en la intersección de la tecnología y la humanidad.')}
              </p>
              <div className="absolute -bottom-10 -right-10 opacity-[0.03] text-[var(--text)] rotate-[-15deg] group-hover:scale-110 transition-transform duration-500">
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
            </motion.div>

            {/* Ubicacion Card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="rounded-[2rem] border border-white/5 relative overflow-hidden group min-h-[300px] flex items-end p-8 md:p-12 shadow-2xl"
            >
              <img
                src="https://images.unsplash.com/photo-1497215842964-222b430dc094?q=80&w=800&auto=format&fit=crop"
                alt={t('workspaceDesk', 'Workspace desk')}
                className="absolute inset-0 w-full h-full object-cover grayscale opacity-20 group-hover:scale-105 group-hover:opacity-30 transition-all duration-700 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/70 to-transparent" />

              <div className="relative z-10 w-full">
                <p className="text-[10px] tracking-[0.2em] text-[var(--primary)] uppercase mb-3 font-bold">
                  {t('ubicacion2', 'UBICACIÓN')}
                </p>
                <h4 className="text-2xl md:text-3xl font-bold text-[var(--text)]">
                  {t('maturinVe', 'Maturín, VE')}
                </h4>
              </div>
            </motion.div>
          </div>
          {/* Indicator: Next Section */}
          <div
            className="mt-20 flex flex-col items-center gap-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
            onClick={() =>
              document
                .getElementById("habilidades")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            <div className="h-20 w-[1px] bg-linear-to-b from-[var(--text)]/20 to-transparent" />
            <div className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[var(--primary)]">
              {t('habilidades', 'Habilidades')}
            </div>
          </div>
        </div>

        <div className="h-40" />

        <div id="habilidades" className="w-full relative scroll-mt-32 pb-20">
          {/* Indicator: Previous Section */}
          <div
            className="mb-20 flex flex-col items-center gap-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
            onClick={() =>
              document
                .getElementById("formacion")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            <div className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[var(--text)]/40">
              {t('formacion', 'Formación')}
            </div>
            <div className="h-20 w-[1px] bg-linear-to-t from-[var(--text)]/20 to-transparent" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 md:mb-24"
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              {t('habilidades', 'Habilidades')}
            </h2>
          </motion.div>

          {technologiesLoading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-56 rounded-[2rem] border border-white/10 bg-[#111111]/30 animate-pulse"
                />
              ))}
            </div>
          ) : technologiesError ? (
            <div className="rounded-[2rem] border border-red-500/20 bg-[#111111]/40 p-8 text-center text-sm text-red-200">
              {t('noSePudieronCargarLasTecnologiasIntenta', 'No se pudieron cargar las tecnologías. Intenta nuevamente más tarde.')}
              {technologiesErrorObject instanceof Error && (
                <div className="mt-3 text-xs text-red-400">
                  {technologiesErrorObject.message}
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {activeCategories.length === 0 ? (
                <div className="rounded-4xl border border-white/10 bg-[#111111]/40 p-8 text-center">
                  <p className="text-sm text-white/70">
                    {t('aunNoHayTecnologiasCargadasEnSupabase', 'Aún no hay tecnologías cargadas en Supabase.')}
                  </p>
                </div>
              ) : (
                activeCategories.map((category, index) => (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.15,
                      type: "spring",
                      stiffness: 100,
                      damping: 20,
                    }}
                    className="relative rounded-4xl border border-[var(--text)]/10 bg-[var(--bg)]/40 p-8 shadow-2xl overflow-hidden"
                  >
                    <h3 className="text-2xl font-bold mb-2 text-[var(--text)]">
                      {t(categoryLabelKeys[category])}
                    </h3>
                    <p className="text-sm leading-6 text-[var(--text)]/60 mb-6">
                      {t(categoryDescriptionKeys[category])}
                    </p>

                    <div className="space-y-4">
                      {technologiesByCategory[category].map(
                        (technology, techIndex) => (
                          <motion.div
                            key={technology.id}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{
                              duration: 0.4,
                              delay: techIndex * 0.08,
                            }}
                            whileHover={{
                              scale: 1.02,
                              borderColor: "rgba(224, 196, 255, 0.3)",
                              backgroundColor: "rgba(255, 255, 255, 0.08)",
                              transition: { duration: 0.2 },
                            }}
                            whileTap={{ scale: 0.98 }}
                            className="rounded-3xl border border-[var(--text)]/10 bg-[var(--text)]/5 p-4"
                          >
                            <div className="flex items-center gap-3 min-w-0 mb-3">
                              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-[var(--text)]/10">
                                {technology.icon_url ? (
                                  <img
                                    src={technology.icon_url}
                                    alt={technology.name}
                                    className="h-full w-full object-contain"
                                  />
                                ) : (
                                  <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--text)]/50">
                                    {t('na', 'N/A')}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[var(--text)]">
                                  {technology.name}
                                </p>
                                <p className="text-[11px] text-[var(--text)]/50">
                                  {formatExperience(
                                    technology.experience_start_date,
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 flex-wrap">
                              <span className="rounded-full bg-[var(--primary)]/15 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--primary)]">
                                {technology.level
                                  ? t(levelLabelKeys[technology.level])
                                  : t('noDefinida', 'No definida')}
                              </span>
                              <motion.div
                                variants={{ hidden: {}, visible: {} }}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                className="w-full sm:w-2/3 h-2 rounded-full bg-[var(--text)]/10 overflow-hidden"
                              >
                                <motion.div
                                  variants={{
                                    hidden: { scaleX: 0 },
                                    visible: {
                                      scaleX: technology.level
                                        ? levelBarStyles[technology.level].scale
                                        : 0,
                                    },
                                  }}
                                  transition={{
                                    duration: 1,
                                    delay: 0.5 + techIndex * 0.1,
                                    ease: "easeOut",
                                  }}
                                  style={{ transformOrigin: "left" }}
                                  className={`${technology.level ? levelBarStyles[technology.level].color : "bg-white/20"} h-full w-full rounded-full`}
                                />
                              </motion.div>
                            </div>
                          </motion.div>
                        ),
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>

        <div id="proyectos" className="w-full relative scroll-mt-32 pb-20">
          {/* Indicator: Previous Section */}
          <div
            className="mb-20 flex flex-col items-center gap-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
            onClick={() =>
              document
                .getElementById("habilidades")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            <div className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[var(--text)]/40">
              {t('habilidades', 'Habilidades')}
            </div>
            <div className="h-20 w-[1px] bg-linear-to-t from-[var(--text)]/20 to-transparent" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 md:mb-24"
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              {t('proyectos', 'Proyectos')}
            </h2>
            <p className="text-[var(--text)]/60 mt-4 max-w-2xl mx-auto">
              {t('exploraMiTrabajoMasRecienteYDescubreComo', 'Explora mi trabajo más reciente y descubre cómo he aplicado diferentes tecnologías para crear soluciones innovadoras')}
            </p>
          </motion.div>

          {isMobile ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <ProjectCarouselMobile />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <ProjectCarousel />
            </motion.div>
          )}
        </div>
        <div className="h-[40vh]" />

        <div
          id="contacto"
          className="w-full relative scroll-mt-32 pb-20 container mx-auto px-6 md:px-0 lg:px-0"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
            {/* Columna Izquierda: Filosofía y Resumen */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="lg:col-span-5 space-y-12"
            >
              <div className="space-y-6">
                <p className="text-[var(--primary)] text-xs uppercase tracking-[0.4em] font-bold">
                  {t('filosofia2', 'Filosofía')}
                </p>
                <h2 className="text-5xl md:text-6xl font-bold text-[var(--text)] leading-[1.05] tracking-tight">
                  <Trans i18nKey="craftingPerformanceThroughRefinedCode">
                    Crafting <br />
                    <span className="text-[var(--text)]/30 italic">
                      Performance.
                    </span>
                    <br />
                    through refined code
                  </Trans>
                </h2>
              </div>

              <div className="space-y-8 max-w-lg">
                <p className="text-[var(--text)]/60 text-lg leading-relaxed font-light">
                  {t('entiendoElDesarrolloComoUnEquilibrio', 'Entiendo el desarrollo como un equilibrio perfecto entre potencia y sutileza. No se trata solo de construir funciones, sino de esculpir algoritmos eficientes que garanticen una velocidad asombrosa y una fluidez impecable en cada píxel, elevando el código a una forma de arte técnico.')}
                </p>
                <div className="pt-4 border-l border-[var(--text)]/10 pl-8">
                  <p className="text-[var(--text)]/40 italic font-light text-md leading-relaxed">
                    {t('laVerdaderaOptimizacionNoEsSoloReducir', '"La verdadera optimización no es solo reducir milisegundos, sino crear una armonía invisible donde la elegancia del código impulsa una experiencia excepcional."')}
                  </p>
                </div>
              </div>

              <motion.div
                className="relative group rounded-3xl overflow-hidden border border-[var(--text)]/10 aspect-video shadow-2xl bg-[var(--text)]/5"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.6 }}
              >
                <img
                  src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=800&auto=format&fit=crop"
                  alt={t('minimalistArchitecture', 'Minimalist Architecture')}
                  className="w-full h-full object-cover grayscale opacity-40 group-hover:opacity-80 group-hover:grayscale-0 transition-all duration-1000"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[var(--bg)] via-transparent to-transparent opacity-60" />
              </motion.div>
            </motion.div>

            {/* Columna Derecha: Formulario y Enlaces */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              className="lg:col-span-7 flex flex-col"
            >
              <ContactForm />

              <div className="grid grid-cols-1  sm:grid-cols-3 gap-12 mt-20 px-8">
                <div className="space-y-4">
                  <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-[var(--primary)]">
                    {t('coordenadas', 'Coordenadas')}
                  </p>
                  <div className="text-[var(--text)]/50 text-sm space-y-1">
                    <p>{t('maturinVenezuela', 'Maturín, Venezuela')}</p>
                    <p>{t('gmt4', 'GMT -4')}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-[var(--primary)]">
                    {t('redes', 'Redes')}
                  </p>
                  <div className="flex flex-col gap-2 text-[var(--text)]/50 text-sm">
                    <a
                      href="https://www.linkedin.com/in/luis-campos-13034b200"
                      target="_blank"
                      className="hover:text-[var(--text)] transition-colors"
                    >
                      {t('linkedin', 'LinkedIn')}
                    </a>
                    <a
                      href="https://github.com/RuisuCode"
                      target="_blank"
                      className="hover:text-[var(--text)] transition-colors"
                    >
                      {t('github', 'GitHub')}
                    </a>
                  </div>
                </div>
                <div className="flex flex-col gap-2 ">
                  <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-[var(--primary)]">
                    {t('directo', 'Directo')}
                  </p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-[var(--text)]/50 text-sm hover:text-[var(--text)] transition-all wrap-break-words"
                  >
                    {contactEmail}
                  </a>
                  <a
                    href="/documents/CV%202.5%20Luis%20Alejandro%20Campos.pdf"
                    download
                      className="text-[var(--text)]/50 text-sm hover:text-[var(--text)] transition-all wrap-break-words"
                  >
                    {t('descargarMiCv', 'Descargar mi CV')}
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <footer className="w-full border-t border-[var(--text)]/5 py-12 px-6 md:px-0 flex flex-col md:flex-row justify-between items-center gap-8 mt-20">
          <p className="text-[var(--text)]/20 text-[10px] uppercase tracking-widest font-medium text-center md:text-left">
            © {new Date().getFullYear()} {t('luisCamposDisenadoYDesarrolladoPorMi', 'Luis Campos · Diseñado y desarrollado por mí mismo')}
          </p>
    
        </footer>
      </motion.div>

      {/* Expanded Bio Overlay */}
      <AnimatePresence>
        {isBioExpanded && (
          <motion.div
            layoutId="bio-card"
            className={[
              "fixed top-4 bottom-4 left-4 right-4 md:top-8 md:bottom-8 md:inset-x-12 lg:inset-x-28 z-50 rounded-3xl",
              "flex flex-col lg:justify-center p-6 md:p-12 lg:p-16 overflow-auto ",
              "backdrop-blur-3xl shadow-2xl border",
              isDarkMode
                ? "bg-[#111111]/40 text-white border-white/10"
                : "bg-[var(--bg)] text-[var(--text)] border-[var(--text)]/10",
            ].join(" ")}
          >
            {/* Top-left BACK action */}
            <motion.button
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onClick={() => setIsBioExpanded(false)}
              className={[
                "absolute top-6 left-6 md:top-8 md:left-8 z-10",
                "inline-flex h-10 px-4 items-center justify-center gap-2",
                "rounded-lg border backdrop-blur-xl",
                "transition-colors duration-300",
                isDarkMode
                  ? "border-white/10 bg-[#111111]/40 text-white/80 hover:bg-white/10 hover:text-white"
                  : "border-black/10 bg-white/60 text-black/70 hover:bg-black/5 hover:text-black",
              ].join(" ")}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
            >
              <span className="text-[10px] tracking-[0.2em] font-bold uppercase whitespace-nowrap">
                {t('back', 'BACK')}
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] shadow-[0_0_8px_var(--primary)]" />
            </motion.button>

            <div className="relative w-full md:h-full h-fit  max-w-5xl mx-auto flex flex-col-reverse lg:flex-row gap-8 lg:gap-16 items-center lg:items-start lg:justify-center pt-20 lg:pt-0">
              {/* Left side */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex-1 relative md:pl-12 lg:pl-16 w-full mt-4 lg:mt-0 flex flex-col lg:justify-center"
              >
                <div className="absolute left-0 top-0 bottom-0 hidden md:flex items-center">
                  <span className="transform -rotate-90 origin-center text-[10px] tracking-[0.3em] uppercase opacity-30 font-bold whitespace-nowrap -ml-28">
                    {t('biography', 'BIOGRAPHY')}
                  </span>
                </div>

                <h2 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-light leading-[1.1] mb-4 lg:mb-6 text-center lg:text-left">
                  <Trans i18nKey="craftingPerformanceThroughRefinedCode2">
                    Crafting <br className="hidden lg:block" />
                    <span className="italic text-[var(--primary)]">
                      Performance
                    </span>{" "}
                    <span className="lg:hidden"></span>
                    <br className="hidden lg:block" />
                    through refined <br className="hidden lg:block" />
                    code.
                  </Trans>
                </h2>

                <div className="space-y-3 lg:space-y-6 text-sm lg:text-lg opacity-70 font-light max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
                  <p>
                    <Trans i18nKey="soyUnDesarrolladorFullStacktsuEn">
                      Soy un <strong>Desarrollador Full Stack</strong>
                      (T.S.U. en Informática) con una sólida trayectoria que
                      combina la rigurosidad académica con la ejecución práctica
                      en entornos de desarrollo profesional, tanto presenciales
                      como remotos. Me especializo en el ecosistema moderno de
                      JavaScript y TypeScript, con un dominio avanzado de
                      <strong>React</strong> y <strong>Next.js</strong> para el
                      frontend, y<strong> Node.js (Express, AdonisJS) </strong>
                      para la arquitectura de servidores.
                    </Trans>
                  </p>
                  <p className="hidden md:block">
                    <Trans i18nKey="miEnfoquePrincipalEsLaCreacionDe">
                      Mi enfoque principal es la creación de{" "}
                      <strong>productos digitales</strong>
                      que no solo sean funcionalmente robustos, sino también
                      altamente escalables y centrados en la experiencia del
                      usuario. Experto en la construcción de interfaces modernas y
                      dinámicas utilizando <strong>Tailwind CSS</strong>,{" "}
                      <strong>Radix UI</strong> y <strong>Framer Motion</strong>
                      para garantizar animaciones fluidas y diseños totalmente
                      responsivos.
                    </Trans>
                  </p>
                  <p>
                    <Trans i18nKey="actualmenteMeEncuentroExpandiendo">
                      <strong>Actualmente</strong>, me encuentro expandiendo
                      activamente mi aprendizaje en nuevas tecnologías del mercado
                      y afinando mis competencias en otros idiomas. Esto me
                      permite mantenerme a la vanguardia de las demandas globales
                      y colaborar eficazmente en{" "}
                      <strong>equipos internacionales</strong> de alto
                      rendimiento.
                    </Trans>
                  </p>
                </div>

                <div className="my-8 lg:mt-12 flex justify-center lg:justify-start">
                  <button
                    onClick={() => {
                      setIsBioExpanded(false);
                      setTimeout(() => {
                        document
                          .getElementById("proyectos")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }, 500);
                    }}
                    className="text-[10px] tracking-[0.3em] uppercase font-bold flex items-center gap-4 hover:text-[var(--primary)] transition-colors"
                  >
                    {t('discoverProjects', 'DISCOVER PROJECTS')}
                    <span className="h-px w-12 bg-current" />
                  </button>
                </div>
              </motion.div>

              {/* Right side */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="w-full max-w-[280px] lg:max-w-[320px] flex flex-col items-center lg:items-start shrink-0 mt-4 lg:mt-0"
              >
                <div className="w-full aspect-4/5 bg-[var(--text)]/5 rounded-2xl overflow-hidden mb-8 relative border border-[var(--text)]/5 shadow-2xl">
                  <img
                    src={profile}
                    alt={t('profile', 'Profile')}
                    className="object-cover w-full h-full grayscale opacity-80 mix-blend-luminosity"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[var(--bg)]/40 to-transparent" />
                </div>

                <div className="w-full space-y-8 px-2">
                  <div className="text-center lg:text-left">
                    <p className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-2 font-bold">
                      {t('location', 'Location')}
                    </p>
                    <p className="text-sm font-medium text-[var(--text)]/90">
                      {t('venezuelaVeGmt4', 'Venezuela, VE / GMT-4')}
                    </p>
                  </div>

                  <div className="text-center lg:text-left">
                    <p className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-2 font-bold">
                      {t('focus', 'Focus')}
                    </p>
                    <p className="text-sm font-medium text-[var(--text)]/90">
                      {t('fullStackAiCloudEngineer', 'Full Stack & AI Cloud Engineer')}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center lg:text-left">
                      <p className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-3 font-bold">
                        {t('networks', 'Networks')}
                      </p>
                      <div className="flex flex-col gap-2">
                        <a
                          href="https://www.linkedin.com/in/luis-campos-13034b200"
                          target="_blank"
                          className="text-xs font-semibold text-[var(--primary)] hover:text-[var(--text)] transition-colors flex items-center justify-center lg:justify-start gap-2"
                        >
                          {t('linkedin', 'LinkedIn')} <ArrowUpRight size={12} />
                        </a>
                        <a
                          href="https://github.com/RuisuCode"
                          target="_blank"
                          className="text-xs font-semibold text-[var(--primary)] hover:text-[var(--text)] transition-colors flex items-center justify-center lg:justify-start gap-2"
                        >
                          {t('github', 'GitHub')} <ArrowUpRight size={12} />
                        </a>
                      </div>
                    </div>

                    <div className="text-center lg:text-left">
                      <p className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-3 font-bold">
                        {t('languages', 'Languages')}
                      </p>
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-semibold text-[var(--text)]/90">
                          <Trans i18nKey="espanolNativo">
                            Español{" "}
                            <span className="text-[10px] opacity-40 font-normal">
                              (Nativo)
                            </span>
                          </Trans>
                        </p>
                        <p className="text-xs font-semibold text-[var(--text)]/90">
                          <Trans i18nKey="inglesB1">
                            Inglés{" "}
                            <span className="text-[10px] opacity-40 font-normal">
                              (B1)
                            </span>
                          </Trans>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-center lg:text-left pt-4 border-t border-[var(--text)]/5">
                    <p className="text-[10px] tracking-[0.2em] uppercase opacity-40 mb-2 font-bold">
                      {t('status', 'Status')}
                    </p>
                    <div className="flex items-center justify-center lg:justify-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                      <p className="text-xs font-medium text-[var(--text)]/60 italic">
                        {t('disponible', 'Disponible')}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
