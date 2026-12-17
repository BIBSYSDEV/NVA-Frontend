import { http, HttpResponse } from 'msw';
import { CristinApiPath } from '../../../../api/apiPaths';
import { CristinProject, ProjectAggregations } from '../../../../types/project.types';
import { CristinPerson, PersonAggregations } from '../../../../types/user.types';
import { makeSearchResponse } from '../../factories/search';
import { apiBaseUrl } from '../urls';

// NOTE: The front page counts the people and projects NVA holds, so these two answer on every app test that starts at
// the root, not only on the search pages.
export const cristinHandlers = [
  http.get(`${apiBaseUrl}${CristinApiPath.Person}`, () =>
    HttpResponse.json(makeSearchResponse<CristinPerson, PersonAggregations>())
  ),
  http.get(`${apiBaseUrl}${CristinApiPath.Project}`, () =>
    HttpResponse.json(makeSearchResponse<CristinProject, ProjectAggregations>())
  ),
];
