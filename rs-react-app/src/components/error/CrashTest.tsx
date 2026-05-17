type Props = {
  shouldCrash: boolean;
};

export default function CrashTest({ shouldCrash }: Props) {
  if (shouldCrash) {
    throw new Error('Simulate render error.');
  }
  return null;
}
