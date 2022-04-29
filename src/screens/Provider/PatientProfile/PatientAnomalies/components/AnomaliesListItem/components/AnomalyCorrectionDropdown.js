import { View, Text } from 'react-native'
import React, { useState } from 'react'


import DropDownPicker from 'react-native-dropdown-picker';

export default function AnomalyCorrectionDropdown({style,item}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState([
    {label: 'AFIB', value: 'AFIB'},
    {label: 'PVC', value: 'PVC'},
   

  ]);
  DropDownPicker.setTheme("DARK");
  
  function getValue(value){
    
    item.setNewLabel(value())
    setValue(value())
  }
  return (
    <DropDownPicker
      open={open}
      value={value}
      items={items}
      setOpen={setOpen}
      setValue={getValue}
      setItems={setItems}
      style={style}

    />
  );
}