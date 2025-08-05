// import React from "react";

// const CommentsList = ({ comments }) => {
//   return (
//     <>
//       <h3 className='sm:text-2xl text-xl font-bold my-6 text-gray-900'>
//         Comments :
//       </h3>
//       {comments.map((comment, index) => (
//         <div key={index}>
//           <h4 className='text-xl font-bold'>{comment.username}</h4>
//           <p className='mt-1 mb-4'>{comment.text}</p>
//         </div>
//       ))}
//     </>
//   );
// };

// export default CommentsList;

// CommentsList.js
import React from "react";

const CommentsList = ({ comments = [] }) => {
  return (
    <div className="mt-6">
      <h3 className="text-2xl font-semibold text-gray-800 mb-4">Comments</h3>
      {comments.length === 0 ? (
        <p className="text-gray-600">No comments yet.</p>
      ) : (
        comments.map((comment, index) => (
          <div key={index} className="mb-4">
            <h4 className="font-bold text-gray-900">{comment.username}</h4>
            <p className="text-gray-700">{comment.text}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default CommentsList;
