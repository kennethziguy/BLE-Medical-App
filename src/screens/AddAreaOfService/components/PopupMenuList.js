import React,{useState,useRef,memo,useEffect} from 'react';
import { View, Text,FlatList,TouchableOpacity } from 'react-native';
import { scale } from 'react-native-size-matters';
import { AreaOfService } from '../../../model/Utils/AreaOfService';
import {Checkbox,VStack,Input,Icon} from 'native-base'
import { ProviderAreaOfService } from '../containers/addAreaOfService';


export default function PopupMenuList(props) {
    const dataList = getDataAndKey(Object.values(AreaOfService))
    const flatlistRef = useRef(null)
    const countryRef = useRef(null);
    const setListRef = useRef(null);
    const addedCountries = [];
    // alert(JSON.stringify(ProviderAreaOfService.providerHasAreaOfServices()))

    function uuidv4() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      }

    function getDataAndKey(dataToObjectList = []){
        const result = dataToObjectList.map((value)=>{
            return {country:value,id:uuidv4(),selected:false}
        })

        return result
    }
    function SearchBar(searchBarProps){
        const [country,setCountry] = useState('');
        useEffect(()=>{
            setListRef.current(dataList.filter(d=>d.country.toLocaleLowerCase().includes(country.toLocaleLowerCase())))
        },[country])

        return (
          <VStack space={5} width="100%" style={searchBarProps.style} >
            <VStack width="100%" space={2}>
              <Text style={{color:'white',fontSize:scale(12),fontWeight:'900'}}>Select all the countries in which you provide medical services</Text>
              <Input
                placeholder="Country"
                variant="filled"
                width="100%"
                value={country}
                bg="gray.200"
                borderRadius={10}
                py={3}
                px={2}
                _web={{
                  _focus: { borderColor: 'muted.300', style: { boxShadow: 'none' } },
                  }}
                InputLeftElement={<Icon size='sm' ml={2} size={5} color="gray.400" />}
                onChangeText={(text)=>{
                    setCountry(text)
                
                }}
              />
            </VStack>
      
          
              
            </VStack>
        )
      }
      const SearchBarMemo = memo(SearchBar)
    
    function renderItem ({item}){
        const [checked,setChecked] = useState(false)
        const {country,id} = item

        const found =  ProviderAreaOfService.getAreaOfServicesByValues().find(e=> e === country);

        const hasData = found === undefined ? false:true

        return (
            <TouchableOpacity onPress={()=> {
               
                ProviderAreaOfService.addAreaOfServiceByValue(country)

               const found =  ProviderAreaOfService.getAreaOfServicesByValues().find(e=> e === country)
                setChecked(found === undefined ? false:true);

            }}
            key={id} 
            style={{width:'100%',flexDirection:'row',backgroundColor:'rgba(23,28,49,255)',padding:scale(10),margin:scale(2)}}>
             <Text style={{color:'black',color:'white',flex:5}}>{country}</Text>
                 <Checkbox value="orange" colorScheme="orange" style={{flex:1}} isChecked={hasData}/>
            </TouchableOpacity>
        )
    }

    const SmartView = memo(renderItem)
    

    function Menu(){
        const [list,setList] = useState(dataList.slice(
            parseInt(dataList.length * 0.80)
        ));
        
       setListRef.current = setList;

        return(
            <View style={{flex:1}}>
             <FlatList
             data={list}
             renderItem={({item}) => {
                 return (
                    <SmartView item={item}/>
                 )
             }}
             keyExtractor={item => item}
             ref={flatlistRef}
         /> 
        </View>
        )
    }

    const MenuMemo = memo(Menu)

    return (
            <>
                <SearchBarMemo style={{paddingBottom:scale(10),marginRight:scale(5)}} setList={setListRef}/>
                 <MenuMemo/>
            </>
            
        
    )
}
