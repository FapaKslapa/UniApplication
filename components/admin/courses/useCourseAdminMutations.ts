import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTRPC } from "@/lib/api";
import type { Course } from "@/lib/courses";
import { extractCalendarId } from "@/lib/orario-utils";

type ActionType = "approve" | "reject" | "delete" | "verify";

export function useCourseAdminMutations() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    action: ActionType | null;
    course: Course | null;
  }>({
    open: false,
    action: null,
    course: null,
  });

  const [addCourseDialog, setAddCourseDialog] = useState(false);
  const [newCourse, setNewCourse] = useState<{
    name: string;
    calendarUrl: string;
    year: number | "";
    academicYear: string;
  }>({
    name: "",
    calendarUrl: "",
    year: "",
    academicYear: "",
  });

  const onMutationSuccess = () => {
    queryClient.invalidateQueries(trpc.courses.getAllForAdmin.queryFilter());
    setConfirmDialog({ open: false, action: null, course: null });
  };

  const approveMutation = useMutation(
    trpc.courses.approve.mutationOptions({
      onSuccess: onMutationSuccess,
    }),
  );
  const rejectMutation = useMutation(
    trpc.courses.reject.mutationOptions({
      onSuccess: onMutationSuccess,
    }),
  );
  const deleteMutation = useMutation(
    trpc.courses.delete.mutationOptions({
      onSuccess: onMutationSuccess,
    }),
  );
  const verifyMutation = useMutation(
    trpc.courses.verify.mutationOptions({
      onSuccess: onMutationSuccess,
    }),
  );

  const addCourseMutation = useMutation(
    trpc.courses.add.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(
          trpc.courses.getAllForAdmin.queryFilter(),
        );
        setAddCourseDialog(false);
        setNewCourse({ name: "", calendarUrl: "", year: "", academicYear: "" });
      },
      onError: (e) => alert(e.message),
    }),
  );

  const handleAction = (action: ActionType, course: Course) =>
    setConfirmDialog({ open: true, action, course });

  const closeConfirmDialog = () =>
    setConfirmDialog({ open: false, action: null, course: null });

  const executeAction = () => {
    if (!confirmDialog.course) return;
    const cid = confirmDialog.course.id;
    if (confirmDialog.action === "approve")
      approveMutation.mutate({ courseId: cid });
    if (confirmDialog.action === "reject")
      rejectMutation.mutate({ courseId: cid });
    if (confirmDialog.action === "delete")
      deleteMutation.mutate({ courseId: cid });
    if (confirmDialog.action === "verify")
      verifyMutation.mutate({ courseId: cid });
  };

  const handleAddCourse = () => {
    if (
      !newCourse.name.trim() ||
      !newCourse.calendarUrl.trim() ||
      newCourse.year === ""
    )
      return alert("Campi obbligatori mancanti");
    const linkId = extractCalendarId(newCourse.calendarUrl);
    if (!linkId) return alert("Link non valido");
    addCourseMutation.mutate({
      name: newCourse.name,
      linkId,
      year: newCourse.year as number,
      academicYear: newCourse.academicYear || undefined,
      addedBy: "admin",
    });
  };

  return {
    confirmDialog,
    handleAction,
    closeConfirmDialog,
    executeAction,
    addCourseDialog,
    setAddCourseDialog,
    newCourse,
    setNewCourse,
    handleAddCourse,
    addCourseMutation,
  };
}
