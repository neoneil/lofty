import { AppLayout } from "@/components/layout-v2/app-layout";
import { getStudentAccess } from "@/lib/access/student-access";
import { requireUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const context = await requireUser();
  const access = await getStudentAccess(context.user.id, context.user.email ?? null);

  return (

    <div className="lofty-v2">
    <AppLayout user={context.user} canAccessAdmin={access.isAdmin} examType={access.examType} accountType={access.accountType} accessUntil={access.accessUntil}>

      {children}

    </AppLayout>
    </div>

  );

}
