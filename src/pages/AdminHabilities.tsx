import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Sparkles, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "../../utils/supabase";
import { useTranslation } from 'react-i18next'
import type {
  CategoryType,
  Technology,
  TechnologyLevel,
} from "../types/project";

type NewTechnologyInput = {
  name: string;
  icon_url: string | null;
  level: TechnologyLevel;
  experience_start_date: string;
  category: CategoryType;
};

const TECHNOLOGIES_QUERY_KEY = ["admin", "technologies"];

const levelLabelKeys: Record<TechnologyLevel, string> = {
  low: "bajo",
  mid: "medio",
  high: "alto",
  very_high: "muyAlto",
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

async function fetchTechnologies() {
  const { data, error } = await supabase
    .from("technologies")
    // i18next-instrument-ignore-next-line
    .select("id, name, icon_url, level, experience_start_date, category")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Technology[];
}

async function createTechnology(payload: NewTechnologyInput) {
  const { error } = await supabase.from("technologies").insert(payload);
  if (error) {
    throw new Error(error.message);
  }
}

async function deleteTechnology(technologyId: number) {
  const { error } = await supabase.from("technologies").delete().eq("id", technologyId);
  if (error) {
    throw new Error(error.message);
  }
}

export default function AdminHabilities() {
  const { t } = useTranslation()
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [technologyToDelete, setTechnologyToDelete] = useState<Technology | null>(null);
  const [name, setName] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [level, setLevel] = useState<TechnologyLevel>("mid");
  const [experienceStartDate, setExperienceStartDate] = useState("");
  const [category, setCategory] = useState<CategoryType>("frontend");

  const {
    data: technologies = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: TECHNOLOGIES_QUERY_KEY,
    queryFn: fetchTechnologies,
  });

  const createTechnologyMutation = useMutation({
    mutationFn: createTechnology,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: TECHNOLOGIES_QUERY_KEY });
      toast.success(t('tecnologiaAgregadaCorrectamente', 'Tecnologia agregada correctamente'));
      setIsModalOpen(false);
      setName("");
      setIconUrl("");
      setLevel("mid");
      setExperienceStartDate("");
      setCategory("frontend");
    },
    onError: (err: Error) => {
      toast.error(err.message || t('noSePudoCrearLaTecnologia', 'No se pudo crear la tecnologia'));
    },
  });

  const deleteTechnologyMutation = useMutation({
    mutationFn: deleteTechnology,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: TECHNOLOGIES_QUERY_KEY });
      toast.success(t('tecnologiaEliminadaCorrectamente', 'Tecnologia eliminada correctamente'));
      setTechnologyToDelete(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || t('noSePudoEliminarLaTecnologia', 'No se pudo eliminar la tecnologia'));
    },
  });

  const handleCreateTechnology = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !experienceStartDate) {
      toast.error(t('nombreYFechaDeInicioSonRequeridos', 'Nombre y fecha de inicio son requeridos'));
      return;
    }

    createTechnologyMutation.mutate({
      name: name.trim(),
      icon_url: iconUrl.trim() || null,
      level,
      experience_start_date: experienceStartDate,
      category,
    });
  };

  const handleDeleteTechnology = () => {
    if (!technologyToDelete) return;
    deleteTechnologyMutation.mutate(technologyToDelete.id);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#5a189a]/20 p-2.5 text-[#c4b5fd]">
            <Sparkles className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">{t('habilities', 'Habilities')}</h1>
            <p className="text-sm text-white/50">
              {t('gestionaLasHabilidadesQueAparecenEnTu', 'Gestiona las habilidades que aparecen en tu portfolio.')}
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#5a189a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6f2dbd]"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 600, damping: 35 }}
        >
          <Plus className="h-4 w-4" />
          {t('agregarTecnologia', 'Agregar tecnologia')}
        </motion.button>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-white/8 bg-[#141414]/80 p-10 text-center text-sm text-white/60">
          {t('cargandoTecnologias2', 'Cargando tecnologias...')}
        </div>
      ) : null}

      {isError ? (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          {t('ocurrioUnErrorAlCargarTecnologias', 'Ocurrio un error al cargar tecnologias:')} {(error as Error)?.message}
        </div>
      ) : null}

      {!isLoading && !isError ? (
        <div className="overflow-hidden rounded-xl border border-white/8 bg-[#141414]/80">
          {technologies.length === 0 ? (
            <div className="p-10 text-center text-sm text-white/45">
              {t('aunNoHayTecnologiasRegistradas', 'Aun no hay tecnologias registradas.')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-white/8 bg-white/5 text-xs uppercase tracking-wide text-white/55">
                  <tr>
                    <th className="px-4 py-3">{t('nombre', 'Nombre')}</th>
                    <th className="px-4 py-3">{t('categoria', 'Categoria')}</th>
                    <th className="px-4 py-3">{t('nivel', 'Nivel')}</th>
                    <th className="px-4 py-3">{t('experienciaDesde', 'Experiencia desde')}</th>
                    <th className="px-4 py-3">{t('icono', 'Icono')}</th>
                    <th className="px-4 py-3 text-right">{t('acciones', 'Acciones')}</th>
                  </tr>
                </thead>
                <tbody>
                  {technologies.map((technology) => (
                    <tr key={technology.id} className="border-b border-white/6 text-white/85">
                      <td className="px-4 py-3 font-medium">{technology.name}</td>
                      <td className="px-4 py-3 text-white/65">
                        {technology.category
                          ? t(categoryLabelKeys[technology.category])
                          : t('sinCategoria', 'Sin categoría')}
                      </td>
                      <td className="px-4 py-3 text-white/65">
                        {technology.level
                          ? t(levelLabelKeys[technology.level])
                          : t('noDefinida', 'No definida')}
                      </td>
                      <td className="px-4 py-3 text-white/65">{technology.experience_start_date}</td>
                      <td className="px-4 py-3 text-white/65">
                        {technology.icon_url ? (
                          <a
                            href={technology.icon_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#c4b5fd] hover:text-[#e9d5ff] underline-offset-4 hover:underline"
                          >
                            {t('verIcono', 'Ver icono')}
                          </a>
                        ) : (
                          t('sinIcono', 'Sin icono')
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setTechnologyToDelete(technology)}
                          disabled={deleteTechnologyMutation.isPending}
                          className="inline-flex items-center gap-1.5 rounded-md border border-red-400/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t('eliminar', 'Eliminar')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      <AnimatePresence>
        {isModalOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <motion.div
              className="w-full max-w-xl rounded-xl border border-white/10 bg-[#0f0f11] shadow-xl"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 460, damping: 34 }}
            >
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <h2 className="text-lg font-semibold text-white">{t('nuevaTecnologia', 'Nueva tecnologia')}</h2>
              <button
                type="button"
                aria-label={t('cerrarModal', 'Cerrar modal')}
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTechnology} className="space-y-4 px-5 py-5">
              <div className="space-y-1.5">
                <label htmlFor="technology-name" className="text-sm text-white/80">
                  {t('nombre', 'Nombre')}
                </label>
                <input
                  id="technology-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-[#141414] px-3 py-2 text-sm text-white outline-none focus:border-[#5a189a]/60"
                  placeholder={t('ejReact', 'Ej: React')}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="technology-icon" className="text-sm text-white/80">
                  {t('urlDelIconoOpcional', 'URL del icono (opcional)')}
                </label>
                <input
                  id="technology-icon"
                  type="url"
                  value={iconUrl}
                  onChange={(event) => setIconUrl(event.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-[#141414] px-3 py-2 text-sm text-white outline-none focus:border-[#5a189a]/60"
                  placeholder="https://..."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="technology-level" className="text-sm text-white/80">
                    {t('nivel', 'Nivel')}
                  </label>
                  <select
                    id="technology-level"
                    value={level}
                    onChange={(event) => setLevel(event.target.value as TechnologyLevel)}
                    className="w-full rounded-lg border border-white/12 bg-[#141414] px-3 py-2 text-sm text-white outline-none focus:border-[#5a189a]/60"
                  >
                    <option value="low">{t('bajo', 'Bajo')}</option>
                    <option value="mid">{t('medio', 'Medio')}</option>
                    <option value="high">{t('alto', 'Alto')}</option>
                    <option value="very_high">{t('muyAlto', 'Muy alto')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="technology-category" className="text-sm text-white/80">
                    {t('categoria', 'Categoria')}
                  </label>
                  <select
                    id="technology-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as CategoryType)}
                    className="w-full rounded-lg border border-white/12 bg-[#141414] px-3 py-2 text-sm text-white outline-none focus:border-[#5a189a]/60"
                  >
                    <option value="cloud">{t('cloud', 'Cloud')}</option>
                    <option value="database">{t('database', 'Database')}</option>
                    <option value="frontend">{t('frontend', 'Frontend')}</option>
                    <option value="languages">{t('languages', 'Languages')}</option>
                    <option value="frameworks">{t('frameworks', 'Frameworks')}</option>
                    <option value="devops/ci-cd">{t('devopsCicd', 'DevOps / CI-CD')}</option>
                    <option value="stack">{t('businessSuites', 'Suites empresariales')}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="technology-start-date" className="text-sm text-white/80">
                  {t('fechaDeInicioDeExperiencia', 'Fecha de inicio de experiencia')}
                </label>
                <input
                  id="technology-start-date"
                  type="date"
                  value={experienceStartDate}
                  onChange={(event) => setExperienceStartDate(event.target.value)}
                  className="w-full rounded-lg border border-white/12 bg-[#141414] px-3 py-2 text-sm text-white outline-none focus:border-[#5a189a]/60"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-white/8 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/75 transition-colors hover:bg-white/8"
                >
                  {t('cancelar', 'Cancelar')}
                </button>
                <button
                  type="submit"
                  disabled={createTechnologyMutation.isPending}
                  className="rounded-lg bg-[#5a189a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6f2dbd] disabled:opacity-50"
                >
                  {createTechnologyMutation.isPending ? t('guardando', 'Guardando...') : t('guardarTecnologia', 'Guardar tecnologia')}
                </button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {technologyToDelete ? (
          <motion.div
            className="fixed inset-0 z-60 flex items-center justify-center bg-black/65 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <motion.div
              className="w-full max-w-md rounded-xl border border-red-400/30 bg-[#0f0f11] shadow-xl"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 460, damping: 34 }}
            >
              <div className="border-b border-red-400/20 px-5 py-4">
                <h2 className="text-lg font-semibold text-white">{t('eliminarTecnologia', 'Eliminar tecnologia')}</h2>
              </div>

              <div className="space-y-2 px-5 py-4 text-sm text-white/75">
                <p>
                  {t('estaAccionNoSePuedeDeshacerVasAEliminar', 'Esta accion no se puede deshacer. Vas a eliminar la tecnologia')}{" "}
                  <span className="font-semibold text-white">{technologyToDelete.name}</span>.
                </p>
                <p className="text-white/50">{t('confirmaSiDeseasContinuar', 'Confirma si deseas continuar.')}</p>
              </div>

              <div className="flex justify-end gap-2 border-t border-white/8 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setTechnologyToDelete(null)}
                  disabled={deleteTechnologyMutation.isPending}
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/75 transition-colors hover:bg-white/8 disabled:opacity-60"
                >
                  {t('cancelar', 'Cancelar')}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteTechnology}
                  disabled={deleteTechnologyMutation.isPending}
                  className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-60"
                >
                  {deleteTechnologyMutation.isPending ? t('eliminando', 'Eliminando...') : t('eliminar', 'Eliminar')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
