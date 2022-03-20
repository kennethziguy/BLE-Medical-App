import { View, Text,Dimensions,StyleSheet } from 'react-native'
import React,{useState,useRef, memo, useCallback} from 'react'
import SlidingUpPanel from 'rn-sliding-up-panel';
import { TouchableOpacity } from 'react-native-gesture-handler'
import {RadioButton} from 'react-native-paper'
import {Avatar,Button} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import DatePicker  from 'react-native-date-picker'
import moment from 'moment';
import { FilterAnomalyList } from './FilterAnomalyList';

export default function FilterLabeledData({selectedFilter,setSelectedFilter,filters,slidingPannelRef}){
    const {type='ALL'} = selectedFilter
    const [checked, setChecked] = useState(type);
    const [open, setOpen] = useState(false)


    function ComposedHeaderText({title}){
        const [date, setDate] = useState(null)
        const [time,setTime] = useState(null)
        const [open, setOpen] = useState(false)

        function CancellableTimeFilter({time}){
            return(
              <View style={[[{flexDirection:'row',width:'70%',justifyContent:'center',alignSelf:'center',backgroundColor:'#262626',height:scale(40),}]]}>
                    <Text allowFontScaling={true} numberOfLines={1} style={{color:'white',alignSelf:'center',fontWeight:'bold'}}>{
                    moment(time).format('hh:mm a')
                }</Text>
                 <Avatar 
                            source={require("../../../../../../assets/icons/close.png")}
                            size='small'
                            avatarStyle={{
                            resizeMode:'contain',
                                height:'60%',
                                tintColor:'white',
                                marginTop:'40%',
                                alignSelf:'flex-end',
                                marginLeft:'60%',
                            }}
                            onPress={()=>{
                                setTime(null)
                                FilterAnomalyList.setTimeFilter(null)

                            }}
                        
                        />   
              </View>
            )
        }
        function CancellableDateFilter({date}){
            return(
              <View style={[[{flexDirection:'row',width:'70%',justifyContent:'center',alignSelf:'center',backgroundColor:'#262626',height:scale(40),}]]}>
                    <Text allowFontScaling={true} numberOfLines={1} style={{color:'white',alignSelf:'center',fontWeight:'bold'}}>{
                    moment(date).format('MMMM DD YYYY')
                }</Text>
                 <Avatar 
                            source={require("../../../../../../assets/icons/close.png")}
                            size='small'
                            avatarStyle={{
                            resizeMode:'contain',
                                height:'60%',
                                tintColor:'white',
                                marginTop:'40%',
                                alignSelf:'flex-end',
                                marginLeft:'60%',
                            }}
                            onPress={()=>{
                                setDate(null)
                                FilterAnomalyList.setDateFilter(null)

                            }}
                        
                        />   
              </View>
            )
        }
        return(
            <View style={{flex:1}}>
            <TouchableOpacity style={{flexDirection:'row',justifyContent:'flex-start'}} onPress={()=>{
                                setOpen(!open)
                            }}>
            <Text allowFontScaling={true} numberOfLines={1} style={[styles.filterTitle]}>{title}</Text>
            <View style={{justifyContent:'center',height:'80%'}}>
                <Avatar 
                            source={require("../../../../../../assets/icons/add.png")}
                            size='small'
                            avatarStyle={{
                            resizeMode:'contain',
                                height:'40%',
                                marginLeft:-scale(18)
                            }}
                            
                        
                        />    
            </View>
            </TouchableOpacity>
             {
                 time !== null?<CancellableTimeFilter time={time}/>:date!==null?<CancellableDateFilter date={date}/>:<></>

             }               

          {
              title === 'Date Filter'?  <DatePicker
              modal
              open={open}
              date={date === null?new Date():date}
              mode='date'
              onConfirm={(date) => {
                FilterAnomalyList.setDateFilter(date)
                setOpen(false)
                setDate(date)
              }}
              onCancel={() => {
                FilterAnomalyList.setDateFilter(null)
                setOpen(false)
                setDate(null)
              }}
          />:  <DatePicker
          modal
          mode='time'
          open={open}
          date={date === null?new Date():date}
          onConfirm={(date) => {
            FilterAnomalyList.setTimeFilter(date)
            setOpen(false)
            setTime(date)
          }}
          onCancel={() => {
            FilterAnomalyList.setTimeFilter(null)
            setOpen(false)
            setTime(null)

          }}
      />
          }
        </View>
        )
    }
    const ComposedHeaderTextMemo = useCallback(ComposedHeaderText,[])

    return(
         <SlidingUpPanel ref={slidingPannelRef} allowDragging={false}
         height={Dimensions.get('screen').height * 0.80}
         draggableRange={{top:Dimensions.get('screen').height * 0.80,bottom:0}}
         friction={10}
         >
            <View style={{flex:1,backgroundColor:'#0D0D0D'}}>

              <View style={{flex:3}}>
              <Text allowFontScaling={true} numberOfLines={1} style={[styles.filterTitle]}>Choose Anomalies</Text>

                    <View style={{alignItems:'center'}}>
                        {filters.map((v,i)=>{
                        return(
                            <TouchableOpacity style={{flexDirection:'row',width:'90%',backgroundColor:'#262626',borderBottomColor:'black',borderWidth:scale(1)}} onPress={() => {
                                FilterAnomalyList.setAnomalyTypeFilter(v)
                                setChecked(v)
                                }}>
                                <Text allowFontScaling={true} numberOfLines={1} style={[styles.anomalyFilter]}>{v}</Text>

                            <RadioButton
                                value={`${v}`}
                                status={ `${checked}`.toLocaleLowerCase() === `${v}`.toLocaleLowerCase() ? 'checked' : 'unchecked' }
                               
                                color='#FAFAFA'
                                uncheckedColor='white'
                                
                            />
                            </TouchableOpacity>
                        )
                        })}
                    </View>
              </View>

                 <ComposedHeaderTextMemo title='Date Filter'/>

                 <ComposedHeaderTextMemo title='Time Filter'/>
                
               


             <Button buttonStyle={{backgroundColor:'#8C8C8C',}} titleStyle={{color:'black'}}  title='Done' style={{padding:'10%',width:'60%'}} containerStyle={{alignSelf:'center',width:'100%',alignItems:'center',flex:2}} onPress={() => {
                    if(slidingPannelRef.current === undefined)return;
  
                    slidingPannelRef.current.hide()

                    setTimeout(()=>{
                        const filters = FilterAnomalyList.getActiveFilter()
                        // console.log('BBB__________FilterLabeledData',filters)

                      setSelectedFilter(filters)
                      setChecked(`${checked}`)

                    },600)
                    
                    

                  }} />
            </View>
        </SlidingUpPanel>
     
    )
  }
  const styles = StyleSheet.create({
      filterResultText:{
        textAlign:'center',
        fontSize:scale(15),
        opacity:0.8,
        color:'white',
        borderRadius:scale(15),
        height:scale(40),
        paddingTop:'2%',
      },
      anomalyFilter:{
          color:'white',
          textAlign:'center',
          fontSize:scale(15),
          padding:scale(10),
          marginBottom:'3%',
          borderRadius:scale(15),
          width:'70%',
          opacity:0.8,
          fontWeight:'bold'

      },
      filterTitle:{
          textAlign:'left',
          fontSize:scale(15),
          fontWeight:'bold',
          padding:scale(10),
          marginBottom:'3%',
          color:'white',
          borderRadius:scale(15)
        }
  })