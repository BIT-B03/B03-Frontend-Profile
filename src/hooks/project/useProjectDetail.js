import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjectThumbnailImageUrl } from '../../api/assetUrl';
import { getProjectStatusMeta } from '../../utils/projectStatus';

export default function useProjectDetail({
  projectHashedId,
  fetchProject,
  errorMessage,
  redirectOnUnauthorized = false,
  requireToken = false,
  normalizeThumbnail = false,
  statusFallbackToProject = false,
}) {
  const navigate = useNavigate();
  const [projectData, setProjectData] = useState(null);
  const [statusMeta, setStatusMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (requireToken && !localStorage.getItem('auth_access_token')) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetchProject(projectHashedId);

      // normalise: API may return { data: { ...project } } or the project directly
      let project = res;
      if (res && res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
        project = res.data;
      }

      const statusSource =
        project?.status ||
        project?.project_status ||
        project?.state ||
        (statusFallbackToProject ? project : null);
      const meta = getProjectStatusMeta(statusSource);
      const normalized = { ...project, status: meta.label, statusTone: meta.tone };

      if (normalizeThumbnail) {
        normalized.thumbnail_url = getProjectThumbnailImageUrl(
          project?.thumbnail || project?.thumbnail_url
        );
      }

      setProjectData(normalized);
      setStatusMeta(meta);
    } catch (err) {
      if (err?.response?.status === 401 && redirectOnUnauthorized) {
        navigate('/login', { replace: true });
        return;
      }
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [
    projectHashedId,
    fetchProject,
    errorMessage,
    redirectOnUnauthorized,
    requireToken,
    normalizeThumbnail,
    statusFallbackToProject,
    navigate,
  ]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (projectData) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [projectData]);

  return {
    projectData,
    statusMeta,
    loading,
    error,
    refetch: load,
  };
}
