type Props = {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  placeholder?: string;
  textarea?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
};

export function InputField({ label, textarea, ...props }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      {textarea ? (
        <textarea className="input input-area" onChange={props.onChange} placeholder={props.placeholder} value={props.value} />
      ) : (
        <input
          autoComplete={props.autoComplete}
          autoFocus={props.autoFocus}
          className="input"
          inputMode={props.inputMode}
          onChange={props.onChange}
          placeholder={props.placeholder}
          type={props.type}
          value={props.value}
        />
      )}
    </label>
  );
}
