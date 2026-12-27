await tapAt(/^button: Cancel /); await wait(.5); return await rows(/button: Apply|Cancel/);
