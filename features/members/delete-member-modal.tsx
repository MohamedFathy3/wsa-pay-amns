"use client";

import { formatMoney } from "@/shared/lib/money";
import { ConfirmModal } from "@/shared/ui/confirm-modal";
import { DetailList } from "@/shared/ui/detail-list";
import { Notice } from "@/shared/ui/notice";
import { useDeleteMember } from "./member.hooks";
import type { Member } from "./member.model";

/** Review step before deleting a member. */
export default function DeleteMemberModal({
  member,
  onClose,
  onDeleted = onClose,
}: {
  member: Pick<Member, "id" | "name" | "loginEmail" | "wallets">;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const remove = useDeleteMember();
  const funded = (member.wallets ?? []).filter(
    wallet => wallet.currency && wallet.balance !== 0
  );

  return (
    <ConfirmModal
      danger
      title="Delete member"
      confirmLabel="Delete member"
      mutation={remove}
      input={member.id}
      onClose={() => {
        remove.reset();
        onClose();
      }}
      onSuccess={onDeleted}
    >
      <DetailList
        items={[
          ["Member", `${member.name} (#${member.id})`],
          ["Login email", member.loginEmail || "—"],
          [
            "Balances",
            funded.length
              ? funded.map(w => formatMoney(w.balance, w.currency)).join(" · ")
              : "No balance",
          ],
        ]}
      />
      {funded.length > 0 && (
        <Notice tone="error">
          This member still holds a balance. Return the funds before deleting.
        </Notice>
      )}
      <Notice>
        The member will disappear from the dashboard and can no longer sign in.
        Their wallets and transactions are kept, but the dashboard has no way to
        restore a deleted member.
      </Notice>
    </ConfirmModal>
  );
}
