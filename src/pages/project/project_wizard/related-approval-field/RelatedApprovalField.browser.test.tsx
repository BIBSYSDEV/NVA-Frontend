import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Formik, FormikProps, useFormikContext } from 'formik';
import { createRef, ReactNode, useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider as ReduxProvider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import userReducer from '../../../../redux/userSlice';
import i18n from '../../../../translations/i18n';
import { CristinProject, ProjectFieldName, SaveCristinProject } from '../../../../types/project.types';
import { Approval } from '../../../../types/approval.types';
import { RoleName, User } from '../../../../types/user.types';
import { toLinkedApproval } from '../../../../utils/approval-helpers';
import { dataTestId } from '../../../../utils/dataTestIds';
import { getIdentifierFromId } from '../../../../utils/general-helpers';
import {
  makeNewProject,
  makeProject,
  makeProjectContributor,
  makeProjectContributorIdentity,
} from '../../../../utils/test-utils/factories/project';
import { makeUser } from '../../../../utils/test-utils/factories/user';
import { makeSearchedApproval } from '../../../../utils/test-utils/msw/handlers/approval';
import { apiBaseUrl } from '../../../../utils/test-utils/msw/urls';
import { RelatedApprovalField } from './RelatedApprovalField';

const linkedApprovalIdentifier = 'a-17';
const linkedApproval = makeSearchedApproval(linkedApprovalIdentifier);
const otherApproval = makeSearchedApproval('a-42');

const projectManagerId = `${apiBaseUrl}/cristin/person/1`;
const projectManager = makeUser({ cristinId: projectManagerId });
const customerId = `${apiBaseUrl}/customer/1`;
const editor = makeUser({ cristinId: `${apiBaseUrl}/cristin/person/2`, customerId, roles: [RoleName.Editor] });

const projectManagedBy = (cristinId: string) => [
  makeProjectContributor({ identity: makeProjectContributorIdentity({ id: cristinId }) }),
];

const savedProject = makeProject({
  id: `${apiBaseUrl}/cristin/project/1`,
  contributors: projectManagedBy(projectManagerId),
  linkedApprovals: [toLinkedApproval(linkedApproval)],
});

const getSearchField = () => page.getByTestId(dataTestId.projectForm.relatedApprovalSearchField);
const getApprovalLink = () => page.getByTestId(dataTestId.common.projectApprovalLink(linkedApprovalIdentifier));
const getHeading = () => page.getByRole('heading', { name: i18n.t('related_approval') });

/** Makes the user project manager in the form values only, as when the contributors tab is edited but not saved */
const MakeProjectManagerInForm = ({ cristinId }: { cristinId: string }) => {
  const { setFieldValue } = useFormikContext<CristinProject>();

  useEffect(() => {
    setFieldValue(ProjectFieldName.Contributors, projectManagedBy(cristinId));
  }, [cristinId, setFieldValue]);

  return null;
};

/** Searches for the approval by its identifier and picks it */
const pickApproval = async (approval: Approval) => {
  await page.getByRole('combobox').fill(getIdentifierFromId(approval.id));
  await page.getByRole('option', { name: approval.title }).click();
};

// TODO: Use the shared render setup from the page-test harness (#8948) when it is merged

const renderField = async (project: SaveCristinProject | CristinProject, user: User | null, formChange?: ReactNode) => {
  const formRef = createRef<FormikProps<SaveCristinProject | CristinProject>>();
  const store = configureStore({ reducer: { user: userReducer }, preloadedState: { user } });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  await render(
    <I18nextProvider i18n={i18n}>
      <ReduxProvider store={store}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <Formik innerRef={formRef} initialValues={project} onSubmit={() => {}}>
              <>
                {formChange}
                <RelatedApprovalField />
              </>
            </Formik>
          </MemoryRouter>
        </QueryClientProvider>
      </ReduxProvider>
    </I18nextProvider>
  );

  return { getLinkedApprovals: () => formRef.current?.values.linkedApprovals };
};

describe('RelatedApprovalField', () => {
  test('Shows the search when the project is being created', async () => {
    await renderField(makeNewProject(), editor);

    await expect.element(getSearchField()).toBeVisible();
  });

  test('Shows the search with the linked approval to the project manager', async () => {
    await renderField(savedProject, projectManager);

    await expect.element(getSearchField()).toBeVisible();
    await expect.element(page.getByRole('combobox')).toHaveValue(linkedApproval.title);
  });

  test('Shows the linked approval read-only to other users', async () => {
    await renderField(savedProject, editor);

    await expect.element(page.getByText(i18n.t('only_project_manager_can_change_approval'))).toBeVisible();
    await expect.element(getApprovalLink()).toHaveTextContent(linkedApproval.title);
    await expect.element(getSearchField()).not.toBeInTheDocument();
  });

  test('Keeps the linked approval of a project from REK read-only, also for the project manager', async () => {
    await renderField(makeProject({ ...savedProject, created: { sourceShortName: 'REK' } }), projectManager);

    await expect.element(page.getByText(i18n.t('approval_of_rek_project_cannot_be_changed'))).toBeVisible();
    await expect.element(getApprovalLink()).toBeVisible();
    await expect.element(getSearchField()).not.toBeInTheDocument();
  });

  test('Hides the field when the user cannot change the approval and no approval is linked', async () => {
    await renderField(makeProject({ ...savedProject, linkedApprovals: [] }), editor);

    await expect.element(getHeading()).not.toBeInTheDocument();
  });

  test('Lets the project manager add an approval', async () => {
    const { getLinkedApprovals } = await renderField(
      makeProject({ ...savedProject, linkedApprovals: [] }),
      projectManager
    );

    await pickApproval(otherApproval);

    await expect.poll(getLinkedApprovals).toEqual([toLinkedApproval(otherApproval)]);
  });

  test('Lets the project manager replace the approval', async () => {
    const { getLinkedApprovals } = await renderField(savedProject, projectManager);
    await expect.element(page.getByRole('combobox')).toHaveValue(linkedApproval.title);

    await pickApproval(otherApproval);

    await expect.poll(getLinkedApprovals).toEqual([toLinkedApproval(otherApproval)]);
  });

  test('Lets the project manager remove the approval', async () => {
    const { getLinkedApprovals } = await renderField(savedProject, projectManager);
    await expect.element(page.getByRole('combobox')).toHaveValue(linkedApproval.title);

    await page.getByRole('combobox').click();
    await page.getByRole('button', { name: 'Clear' }).click();

    await expect.poll(getLinkedApprovals).toEqual([]);
  });

  test('Decides from the saved project, so becoming project manager in the form does not unlock the approval', async () => {
    await renderField(savedProject, editor, <MakeProjectManagerInForm cristinId={editor.cristinId ?? ''} />);

    await expect.element(page.getByText(i18n.t('only_project_manager_can_change_approval'))).toBeVisible();
    await expect.element(getSearchField()).not.toBeInTheDocument();
  });
});
