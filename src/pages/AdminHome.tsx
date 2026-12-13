import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  FolderKanban,
  MoreVertical,
  Rocket,
  Star,
} from "lucide-react";
import { Link } from "react-router";
import { supabase } from "../../utils/supabase";
import { useTranslation } from 'react-i18next'
import type {
  AdminProjectSummary,
  AdminProjectSummaryRow,
  CategoryType,
  ProjectStatus,
  Technology,
  TechnologyLevel,
} from "../types/project";

const projectStatusLabelKeys: Record<ProjectStatus, string> = {
  in_development: "enDesarrollo",
  finished: "finalizado",
  maintenance: "mantenimiento",
  planning: "enPlanificacion",
};

const categoryLabelKeys: Record<CategoryType, string> = {
  cloud: "cloud",
  database: "database",
  frontend: "frontend",
  languages: "languages",
  frameworks: "frameworks",
  stack: "businessSuites",
  "devops/ci-cd": "devopsCicd",
};

const levelLabelKeys: Record<TechnologyLevel, string> = {
  low: "bajo",
  mid: "medio",
  high: "alto",
  very_high: "muyAlto",
};

const PROJECTS_QUERY_KEY = ["admin", "home", "projects"] as const;
const TECHNOLOGIES_QUERY_KEY = ["admin", "home", "technologies"] as const;

async function fetchAdminProjects(): Promise<AdminProjectSummary[]> {
  const { data, error } = await supabase
    .from("projects")
    .select(
      // i18next-instrument-ignore-next-line
      `id, name, company_name, status, launch_date, priority_order,
      project_technologies(technology_id, technologies(name, icon_url))`,
    )
    .order("id", { ascending: false })
    .limit(10);

  if (error) {
    throw new Error(error.message);
  }

  const projects = (data ?? []) as AdminProjectSummaryRow[];

  return projects.map((project) => {
    const technologyRelation =
      project.project_technologies?.[0]?.technologies;
    const firstTechnology = Array.isArray(technologyRelation)
      ? technologyRelation[0]
      : technologyRelation;

    return {
      id: project.id,
      name: project.name,
      status: project.status,
      company_name: project.company_name,
      launch_date: project.launch_date,
      priority_order: project.priority_order,
      firstTechnology: firstTechnology?.name ?? null,
      firstTechnologyIcon: firstTechnology?.icon_url ?? null,
    };
  });
}

async function fetchAdminTechnologies(): Promise<Technology[]> {
  const { data, error } = await supabase
    .from("technologies")
    // i18next-instrument-ignore-next-line
    .select("id, name, icon_url, level, category, experience_start_date")
    .order("id", { ascending: false })
    .limit(10);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Technology[];
}

export default function AdminHome() {
  const { t } = useTranslation()
  const {
    data: projects = [],
    isLoading: projectsLoading,
    isError: projectsError,
    error: projectsErrorObject,
  } = useQuery({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: fetchAdminProjects,
  });

  const {
    data: technologies = [],
    isLoading: techLoading,
    isError: techError,
    error: techErrorObject,
  } = useQuery({
    queryKey: TECHNOLOGIES_QUERY_KEY,
    queryFn: fetchAdminTechnologies,
  });

  const stats = useMemo(() => {
    const finishedCount = projects.filter(
      (project) => project.status === "finished",
    ).length;
    const activeCount = projects.filter(
      (project) =>
        project.status === "in_development" ||
        project.status === "planning" ||
        project.status === "maintenance",
    ).length;

    return [
      {
        label: t('proyectosRegistrados', 'Proyectos registrados'),
        value: projects.length.toString(),
        icon: FolderKanban,
        badge: t('finishedCountFinalizados', '{{finishedCount}} finalizados', { finishedCount }),
      },
      {
        label: t('proyectosActivos', 'Proyectos activos'),
        value: activeCount.toString(),
        icon: Rocket,
        badge: t('enCurso', 'En curso'),
      },
      {
        label: t('tecnologias', 'Tecnologías'),
        value: technologies.length.toString(),
        icon: Star,
        badge: t('recientes', 'Recientes'),
      },
      {
        label: t('proyectosConPrioridad', 'Proyectos con prioridad'),
        value: projects
          .filter((project) => project.priority_order !== null)
          .length.toString(),
        icon: BarChart3,
        badge: t('ordenados', 'Ordenados'),
      },
    ];
  }, [projects, technologies.length, t]);

  const recentProjects = useMemo(
    () =>
      [...projects]
        .sort(
          (a, b) =>
            (b.priority_order ?? 0) - (a.priority_order ?? 0) || b.id - a.id,
        )
        .slice(0, 5),
    [projects],
  );

  const recentTechnologies = useMemo(
    () => [...technologies].slice(0, 5),
    [technologies],
  );

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
            {t('resumenDelPortfolio', 'Resumen del Portfolio')}
          </h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-[#6f2dbd]/90">
            {t('visionGeneralDeProyectosYTecnologia', 'Visión general de proyectos y tecnología cargados en Supabase')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
       
          <Link
            to="/admin/projects"
            className="rounded-lg bg-[#c4b5fd] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#111111] hover:bg-[#ddd6fe] transition-colors"
          >
            {t('nuevoProyecto2', '+ Nuevo proyecto')}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {stats.map((card) => (
          <div
            key={card.label}
            className="relative rounded-xl border border-white/8 bg-[#141414] p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="rounded-lg bg-[#5a189a]/20 p-2.5 text-[#c4b5fd]">
                <card.icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <span className="rounded-md bg-[#5a189a]/35 px-2 py-0.5 text-[11px] font-semibold text-[#e9d5ff]">
                {card.badge}
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold tabular-nums text-white">
              {card.value}
            </p>
            <p className="mt-1 text-sm text-white/50">{card.label}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-white/8 bg-[#141414] overflow-hidden">
        <div className="flex flex-col gap-4 px-5 py-4 border-b border-white/6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              {t('proyectosRecientes', 'Proyectos recientes')}
            </h2>
            <p className="text-xs text-white/50">
              {t('losProyectosMasRelevantesYConMayor', 'Los proyectos más relevantes y con mayor prioridad.')}
            </p>
          </div>
          <Link
            to="/admin/projects"
            className="text-xs font-medium text-[#c4b5fd] hover:text-[#ddd6fe]"
          >
            {t('verTodos', 'Ver todos')}
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/6 text-[11px] uppercase tracking-wider text-white/40">
                <th className="px-5 py-3 font-medium">{t('proyecto', 'Proyecto')}</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">
                  {t('empresa', 'Empresa')}
                </th>
                <th className="px-5 py-3 font-medium">{t('estado', 'Estado')}</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">
                  {t('lanzamiento', 'Lanzamiento')}
                </th>
                <th className="px-5 py-3 font-medium w-10" />
              </tr>
            </thead>
            <tbody>
              {projectsLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-white/50"
                  >
                    {t('cargandoProyectos', 'Cargando proyectos...')}
                  </td>
                </tr>
              ) : projectsError ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-red-300"
                  >
                    {t('errorCargandoProyectos', 'Error cargando proyectos:')}{" "}
                    {(projectsErrorObject as Error)?.message}
                  </td>
                </tr>
              ) : recentProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-white/50"
                  >
                    {t('noHayProyectosRegistradosAun', 'No hay proyectos registrados aún.')}
                  </td>
                </tr>
              ) : (
                recentProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-white/4 last:border-0 hover:bg-white/2"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-[#ffff]/20 p-2 flex items-center justify-center">
                          {project.firstTechnologyIcon ? (
                            <img
                              src={project.firstTechnologyIcon}
                              alt={project.firstTechnology ?? t('tecnologia', 'Tecnología')}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <div className="h-4 w-4 rounded-md bg-[#5a189a]/50" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate">
                            {project.name}
                          </p>
                          <p className="text-xs text-white/40 truncate">
                            {project.firstTechnology
                              ? t('tecnologiaFirstTechnology', 'Tecnología: {{firstTechnology}}', { firstTechnology: project.firstTechnology })
                              : project.priority_order
                                ? t('prioridadPriorityOrder', 'Prioridad {{priority_order}}', { priority_order: project.priority_order })
                                : t('sinTecnologia', 'Sin tecnología')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-white/55 hidden md:table-cell">
                      {project.company_name || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={[
                          "inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase",
                          project.status === "finished"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : project.status === "in_development"
                              ? "bg-yellow-500/15 text-yellow-300"
                              : project.status === "maintenance"
                                ? "bg-sky-500/15 text-sky-300"
                                : "bg-white/10 text-white/60",
                        ].join(" ")}
                      >
                        {projectStatusLabelKeys[project.status]
                          ? t(projectStatusLabelKeys[project.status])
                          : project.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-white/55 hidden md:table-cell">
                      {project.launch_date || t('noDefinida', 'No definida')}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        className="p-1.5 rounded-md text-white/40 hover:bg-white/8 hover:text-white/70"
                        aria-label={t('masAcciones', 'Más acciones')}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-white/8 bg-[#141414] overflow-hidden">
        <div className="flex flex-col gap-4 px-5 py-4 border-b border-white/6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              {t('tecnologiasRecientes', 'Tecnologías recientes')}
            </h2>
            <p className="text-xs text-white/50">
              {t('ultimasTecnologiasAgregadasALaBaseDe', 'Últimas tecnologías agregadas a la base de datos.')}
            </p>
          </div>
          <Link
            to="/admin/habilities"
            className="text-xs font-medium text-[#c4b5fd] hover:text-[#ddd6fe]"
          >
            {t('verTodo', 'Ver todo')}
          </Link>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {techLoading ? (
            <div className="col-span-full rounded-2xl border border-white/8 bg-[#111111]/60 p-8 text-center text-white/50">
              {t('cargandoTecnologias', 'Cargando tecnologías...')}
            </div>
          ) : techError ? (
            <div className="col-span-full rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-red-200">
              {t('errorCargandoTecnologias', 'Error cargando tecnologías:')} {(techErrorObject as Error)?.message}
            </div>
          ) : recentTechnologies.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-white/8 bg-[#111111]/60 p-8 text-center text-white/50">
              {t('noHayTecnologiasRegistradasAun', 'No hay tecnologías registradas aún.')}
            </div>
          ) : (
            recentTechnologies.map((technology) => (
              <div
                key={technology.id}
                className="rounded-3xl border border-white/8 bg-[#111111]/70 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-white/40">
                      {t('tecnologia', 'Tecnología')}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-white">
                      {technology.name}
                    </h3>
                  </div>
                  <div className="rounded-2xl bg-[#5a189a]/10 px-3 py-1 text-[11px] font-semibold uppercase text-[#c4b5fd]">
                    {technology.level
                      ? t(levelLabelKeys[technology.level] ?? technology.level)
                      : "—"}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/50">
                  <span className="rounded-full border border-white/10 px-2 py-1">
                    {technology.category
                      ? t(categoryLabelKeys[technology.category] ?? technology.category)
                      : t('sinCategoria', 'Sin categoría')}
                  </span>
                  {technology.icon_url ? (
                    <a
                      href={technology.icon_url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-white/5 px-2 py-1 text-white/70 hover:bg-white/10"
                    >
                      {t('icono', 'Icono')}
                    </a>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
