
export const areHoursEqual = (source, target) => {
  if (!source?.enabled || !target?.enabled) {
    return false;
  }

  const sourceSlots = source.slots || [];
  const targetSlots = target.slots || [];

  if (sourceSlots.length !== targetSlots.length) {
    return false;
  }

  return sourceSlots.every((slot, index) => {
    const targetSlot = targetSlots[index];

    return (
      slot.start === targetSlot.start &&
      slot.end === targetSlot.end
    );
  });
};
