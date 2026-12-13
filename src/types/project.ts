export type ProjectStatus =
  | "in_development"
  | "finished"
  | "maintenance"
  | "planning";

export type TechnologyLevel = "low" | "mid" | "high" | "very_high";

export type CategoryType =
  | "cloud"
  | "database"
  | "frontend"
  | "languages"
  | "frameworks"
  | "stack"
  | "devops/ci-cd";

export interface Technology {
  id: number;
  name: string;
  icon_url: string | null;
  level: TechnologyLevel | null;
  experience_start_date: string;
  category: CategoryType | null;
}

export interface Link {
  id: number;
  project_id: number;
  label: string;
  url: string;
}

export interface Project {
  id: number;
  name: string;
  cover_img: string | null;
  description: string | null;
  bucket_folder: string | null;
  status: ProjectStatus;
  company_name: string | null;
  priority_order: number | null;
  launch_date: string | null;
  technologies?: Technology[];
  links?: Link[];
}

export interface ProjectTechnology {
  project_id: number;
  technology_id: number;
}

export type ProjectWithRelations = Omit<
  Project,
  "technologies" | "links"
> & {
  technologies?: Array<{
    technology_id: number;
    technologies: Technology | Technology[] | null;
  }> | null;
  links?: Link[] | null;
};

export type AdminProjectListItem = Pick<
  Project,
  | "id"
  | "name"
  | "cover_img"
  | "description"
  | "bucket_folder"
  | "status"
  | "company_name"
  | "priority_order"
>;

export type AdminProjectSummary = Pick<
  Project,
  "id" | "name" | "status" | "company_name" | "launch_date" | "priority_order"
> & {
  firstTechnology: string | null;
  firstTechnologyIcon: string | null;
};

export type AdminProjectSummaryRow = Pick<
  Project,
  "id" | "name" | "status" | "company_name" | "launch_date" | "priority_order"
> & {
  project_technologies?: Array<{
    technology_id: number;
    technologies?:
      | Pick<Technology, "name" | "icon_url">
      | Pick<Technology, "name" | "icon_url">[]
      | null;
  }> | null;
};

export type TechnologyOption = Pick<
  Technology,
  "id" | "name" | "icon_url" | "level" | "category"
>;

export type ProjectLinkInput = Pick<Link, "label" | "url">;
