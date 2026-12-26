const Card = ({ children, headerSlot, className }) => {
  return (
    <div className={className}>
      <section className='ios-glass rounded-3xl px-4 py-5 text-slate-200'>
        {headerSlot}
        <section>{children}</section>
      </section>
    </div>
  )
}
export default Card
