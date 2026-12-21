"use client";

import { useState } from "react";
import { ConfirmModal } from "@/shared/ui/confirm-modal";
import { Field, Select } from "@/shared/ui/field";
import { useAssignRole } from "./admin.hooks";
import type { Admin, Role } from "./admin.service";

export default function AssignRoleModal({
  admin,
  roles,
  onClose,
}: {
  admin: Admin;
  roles: Role[];
  onClose: () => void;
}) {
  const assign = useAssignRole();
  const [roleId, setRoleId] = useState(roles[0]?.id ?? "");
  return (
    <ConfirmModal
      title="Assign role"
      confirmLabel="Assign role"
      mutation={assign}
      input={{ adminId: admin.id, roleId }}
      onClose={onClose}
    >
      <p className="leading-6">
        Replaces any role <b>{admin.name || admin.email}</b> already has.
      </p>
      <Field label="Role">
        <Select
          value={roleId}
          onChange={event => setRoleId(event.target.value)}
        >
          {roles.map(role => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </Select>
      </Field>
    </ConfirmModal>
  );
}
