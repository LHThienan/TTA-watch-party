import "../../style/css/text-input.css";
import ClearIcon from '../../assets/cross.svg';
import { useFadeTransition } from "../../helpers/customHooks.js";
import { useRef, useState, useEffect } from 'react';

function TextInput({ 
  id, 
  name, 
  placeholder, 
  value = '', 
  onTextChanged 
}) {
  const inputRef = useRef(null);
  const crossImgRef = useRef(null);

  const [showCleanTextButton, setShowCleanTextButton] = useState(false);
  useFadeTransition(crossImgRef, showCleanTextButton);

  // Khi value prop thay đổi từ ngoài
  useEffect(() => {
    setShowCleanTextButton(Boolean(value));
  }, [value]);

  const onValueChanged = (val) => {
    onTextChanged(val);
    // vẫn focus lại input nếu clear
    if (!val) inputRef.current.focus();
  }

  return (
    <div className="text-input-container">
      <input
        id={id}
        name={name}
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => onValueChanged(e.target.value)}
      />
      <div className="bottom-outline"></div>
      {showCleanTextButton && (
        <img
          ref={crossImgRef}
          className='delete-text-cross'
          onClick={() => onValueChanged('')}
          src={ClearIcon}
          alt="Clear text"
        />
      )}
    </div>
  );
}

export default TextInput;
