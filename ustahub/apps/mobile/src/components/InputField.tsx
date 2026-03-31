import type { Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { KeyboardTypeOptions, ReturnKeyTypeOptions, TextInputProps } from 'react-native';

import { theme } from '../styles/theme';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  editable?: boolean;
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoFocus?: boolean;
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  inputRef?: Ref<TextInput>;
  rightLabel?: string;
  onRightPress?: () => void;
};

export function InputField(props: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{props.label}</Text>
        {props.rightLabel && props.onRightPress ? (
          <Pressable onPress={props.onRightPress}>
            <Text style={styles.rightLabel}>{props.rightLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      <TextInput
        multiline={props.multiline}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={theme.colors.muted}
        secureTextEntry={props.secureTextEntry}
        keyboardType={props.keyboardType}
        editable={props.editable}
        returnKeyType={props.returnKeyType}
        onSubmitEditing={props.onSubmitEditing}
        autoCapitalize={props.autoCapitalize}
        autoFocus={props.autoFocus}
        autoComplete={props.autoComplete}
        textContentType={props.textContentType}
        ref={props.inputRef}
        selectionColor={theme.colors.accent}
        style={[styles.input, props.multiline && styles.multiline]}
        value={props.value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    color: theme.colors.dark,
    fontWeight: '600',
  },
  rightLabel: {
    color: theme.colors.blue,
    fontWeight: '700',
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#dde3ea',
    borderRadius: theme.radius.lg,
    backgroundColor: '#fbfbfc',
    paddingHorizontal: 14,
    color: theme.colors.dark,
  },
  multiline: {
    minHeight: 120,
    paddingVertical: 14,
    textAlignVertical: 'top',
  },
});
